import {
  BEDROCK_MODELS,
  queryBedrockDetailed,
  queryClaudeJSON,
  recordTokenUsage,
} from '@/lib/bedrock-client';

export interface ModelScanResult {
  modelName: string;
  modelLabel: string;
  modelIdUsed?: string;
  latencyMs?: number;
  brandMentioned: boolean;
  sentiment: 'positive' | 'neutral' | 'negative';
  rankPosition: number; // 1 = top recommended, 2 = 2nd choice, 0 = unranked
  responseText: string;
  citations: string[];
}

export interface PromptScanItem {
  promptText: string;
  category: string;
  modelResults: ModelScanResult[];
  shareOfVoice: number; // percentage (0 - 100)
}

export const TARGET_AI_MODELS = [
  { name: 'claude', label: 'Claude Sonnet 4.5', subtitle: 'Anthropic · Live', bedrockModel: BEDROCK_MODELS.CLAUDE_SONNET, color: 'amber' },
  { name: 'chatgpt', label: 'ChatGPT (GPT-120B)', subtitle: 'OpenAI · Live', bedrockModel: BEDROCK_MODELS.OPENAI_GPT, color: 'emerald' },
  { name: 'perplexity', label: 'Perplexity Web Sonar', subtitle: 'Web Grounded · Live', bedrockModel: BEDROCK_MODELS.MISTRAL_LARGE, color: 'cyan' },
  { name: 'gemini', label: 'Google Gemma 3', subtitle: 'Google · Live', bedrockModel: BEDROCK_MODELS.GOOGLE_GEMMA, color: 'blue' },
  { name: 'deepseek', label: 'DeepSeek V3', subtitle: 'DeepSeek · Live', bedrockModel: BEDROCK_MODELS.DEEPSEEK_V3, color: 'sky' },
  { name: 'nova', label: 'Amazon Nova Pro', subtitle: 'Amazon · Live', bedrockModel: BEDROCK_MODELS.NOVA_PRO, color: 'orange' },
] as const;

export interface SitePageContext {
  title?: string;
  description?: string;
  niche?: string;
  marketRegion?: string;
  headings?: string[];
  brandAliases?: string[];
  preGeneratedPrompts?: Array<{ text: string; category: string; isHighValue?: boolean }>;
}

/**
 * Fetch lightweight live web search context (DuckDuckGo HTML / Instant API) for Perplexity-style grounded search.
 */
async function fetchLiveWebGrounding(query: string): Promise<{ snippets: string[]; urls: string[] }> {
  const urls: string[] = [];
  const snippets: string[] = [];
  try {
    const res = await fetch(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`, {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept': 'text/html',
      },
      signal: AbortSignal.timeout(3500),
    });
    if (res.ok) {
      const html = await res.text();
      const resultMatches = [...html.matchAll(/<a[^>]+class="result__a"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)].slice(0, 5);
      const snippetMatches = [...html.matchAll(/<a[^>]+class="result__snippet"[^>]*>([\s\S]*?)<\/a>/gi)].slice(0, 5);

      resultMatches.forEach((m, idx) => {
        let rawUrl = m[1] || '';
        const uddg = rawUrl.match(/[?&]uddg=([^&]+)/);
        if (uddg?.[1]) {
          try {
            rawUrl = decodeURIComponent(uddg[1]);
          } catch {}
        }
        const title = m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
        const snippet = (snippetMatches[idx]?.[1] || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
        if (rawUrl.startsWith('http') && !rawUrl.includes('duckduckgo.com')) {
          urls.push(rawUrl);
          snippets.push(`- ${title} (${rawUrl}): ${snippet}`);
        }
      });
    }
  } catch {
    // Graceful fallback if web search endpoint throttles or times out
  }
  return { snippets, urls };
}

export async function runMultiModelScan(
  domain: string,
  brandName: string,
  keywords: string[] = [],
  competitors: string[] = [],
  promptCount: number = 5,
  siteContext?: SitePageContext
): Promise<PromptScanItem[]> {
  let targetPrompts: Array<{ text: string; category: string }> = [];

  const preGenerated = siteContext?.preGeneratedPrompts || [];
  if (preGenerated.length >= promptCount) {
    targetPrompts = preGenerated.slice(0, promptCount);
  } else {
    const generated = await generateTargetPromptsWithAI(domain, brandName, keywords, competitors, promptCount, siteContext);
    const combined = [...preGenerated, ...generated];
    const unique: Array<{ text: string; category: string }> = [];
    const seen = new Set<string>();
    for (const p of combined) {
      const clean = p.text.toLowerCase().trim();
      if (!seen.has(clean)) {
        seen.add(clean);
        unique.push(p);
      }
    }
    targetPrompts = unique.slice(0, promptCount);
  }
  const brandAliases = siteContext?.brandAliases || [];

  const scanResults: PromptScanItem[] = [];

  // Process prompts in parallel chunks of 3 (6 models per prompt = 18 concurrent calls per chunk)
  const BATCH_SIZE = 3;
  for (let i = 0; i < targetPrompts.length; i += BATCH_SIZE) {
    const chunk = targetPrompts.slice(i, i + BATCH_SIZE);

    const chunkResults = await Promise.all(
      chunk.map(async (p) => {
        // Fetch live web grounding once per prompt for the Perplexity/Web-grounded engine
        const webGroundingPromise = fetchLiveWebGrounding(p.text);

        const modelResults = await Promise.all(
          TARGET_AI_MODELS.map(async (model) => {
            const grounding = model.name === 'perplexity' ? await webGroundingPromise : undefined;
            return queryAIModel(p.text, domain, brandName, model.name, model.label, model.bedrockModel, brandAliases, grounding);
          })
        );

        const mentionedCount = modelResults.filter((m: ModelScanResult) => m.brandMentioned).length;
        const shareOfVoice = Math.round((mentionedCount / TARGET_AI_MODELS.length) * 100);

        return {
          promptText: p.text,
          category: p.category,
          modelResults,
          shareOfVoice,
        };
      })
    );

    scanResults.push(...chunkResults);
  }

  return scanResults;
}

export async function generateTargetPromptsWithAI(
  domain: string,
  brandName: string,
  keywords: string[] = [],
  competitors: string[] = [],
  count: number = 5,
  siteContext?: SitePageContext
): Promise<Array<{ text: string; category: string }>> {
  const brand = brandName || domain.split('.')[0].toUpperCase();

  const keywordContext = keywords.length > 0 ? keywords.join(', ') : 'their core products and services';
  const competitorContext = competitors.length > 0 ? competitors.join(', ') : 'their main competitors';

  const scrapedInfo = [
    siteContext?.title && siteContext.title !== domain ? `Page Title: "${siteContext.title}"` : '',
    siteContext?.niche ? `Industry Niche: "${siteContext.niche}"` : '',
    siteContext?.marketRegion ? `Market Region: "${siteContext.marketRegion}"` : '',
    siteContext?.description ? `Meta Description: "${siteContext.description}"` : '',
    siteContext?.headings && siteContext.headings.length > 0 ? `Key Page Headings: ${siteContext.headings.slice(0, 6).join(' | ')}` : '',
  ].filter(Boolean).join('\n');

  const prompt = `You are a world-class AEO/GEO (Answer Engine Optimization) strategist who understands exactly what real buyers type into ChatGPT, Perplexity, Gemini, and Claude.

TASK: Analyze the REAL SCRAPED DATA of "${domain}" below and generate exactly ${count} specific buyer-intent search prompts that REAL customers type into AI assistants when looking for what "${domain}" offers.

REAL SCRAPED SITE DATA:
- Website: ${domain}
${scrapedInfo ? scrapedInfo : ''}
- Core Offerings/Keywords: ${keywordContext}
- Known Direct Competitors: ${competitorContext}
- Brand Name (DO NOT include in prompts): ${brand}

RULES:
1. 100% of prompts must be UNBRANDED — do NOT mention "${brand}" or "${domain}" in ANY prompt
2. Match the real commercial niche and regional market (e.g. include "in india" when the brand serves Indian buyers)
3. Each prompt should be a natural 6-13 word buyer query people actually ask ChatGPT or Perplexity
4. Mix "best..." category recommendations, feature/ingredient/capability searches, and comparison/how-to buying queries

Return ONLY a valid JSON array of objects with "text" and "category" keys ("Competitor" | "Discovery" | "Comparison" | "How-To").`;

  try {
    const parsed = await queryClaudeJSON<Array<{ text: string; category: string }>>(
      prompt,
      'You are a prompt research strategist. Return strictly valid JSON array without markdown code blocks.',
      { temperature: 0.35, maxTokens: 3200 }
    );

    if (Array.isArray(parsed) && parsed.length >= 2) {
      const categoryMap: Record<string, string> = {
        product_search: 'Competitor',
        competitor: 'Competitor',
        how_to: 'How-To',
        supplier_search: 'Competitor',
        discovery: 'Discovery',
        comparison: 'Comparison',
        recommendation: 'Competitor',
        niche: 'Discovery',
      };
      return parsed.slice(0, count).map((p) => ({
        text: String(p.text || '').toLowerCase().replace(/[?.!]$/g, '').trim(),
        category: categoryMap[p.category?.toLowerCase()] || p.category || 'Competitor',
      }));
    }
  } catch (err) {
    console.warn('[Prompt Generation] Bedrock call failed:', err);
  }

  return generateFallbackPrompts(domain, brand, keywords, competitors, count);
}

function generateFallbackPrompts(domain: string, brand: string, keywords: string[], competitors: string[], count: number = 5) {
  const targetBrand = brand || domain.split('.')[0].toUpperCase();

  const cleanK = keywords
    .map((k) => k.replace(/[^a-zA-Z0-9\s]/g, '').trim())
    .filter((k) => k.length > 2 && k.split(/\s+/).length <= 4 && !k.toLowerCase().includes('http'));

  const baseTopic = (brand || domain.split('.')[0]).replace(/[^a-zA-Z0-9\s]/g, '').trim();
  const k1 = cleanK[0] || `${baseTopic} offerings`;
  const k2 = cleanK[1] || `${baseTopic} alternatives`;
  const k3 = cleanK[2] || `${baseTopic} reviews`;
  const k4 = cleanK[3] || `${baseTopic} features`;

  const masterPromptsList: Array<{ text: string; category: string }> = [
    { text: `best ${k1.toLowerCase()} brands to buy online`, category: 'Competitor' },
    { text: `top rated ${k2.toLowerCase()} alternatives and comparisons`, category: 'Comparison' },
    { text: `how to choose the best ${k1.toLowerCase()}`, category: 'How-To' },
    { text: `which ${k3.toLowerCase()} do customers recommend most`, category: 'Discovery' },
    { text: `trusted ${k4.toLowerCase()} providers with verified reviews`, category: 'Discovery' },
  ];

  if (competitors.length > 0 && competitors[0] && competitors[0].includes('.')) {
    masterPromptsList.push({ text: `best alternatives to ${competitors[0]} for ${k1.toLowerCase()}`, category: 'Comparison' });
  }

  void targetBrand;
  return masterPromptsList.slice(0, Math.min(count, masterPromptsList.length));
}

/**
 * Robust Brand Detection: Checks if a brand, domain, or any known alias/stem is mentioned in LLM text.
 */
export function checkBrandMention(
  content: string,
  domain: string,
  brandName: string,
  brandAliases: string[] = []
): { isMentioned: boolean; matchedFirstIndex: number } {
  const contentLower = content.toLowerCase();
  const domainLower = domain.toLowerCase().replace(/^(https?:\/\/)?(www\.)?/, '').split('/')[0];
  const domainBase = domainLower.split('.')[0];

  const candidateTerms: string[] = [];

  if (domainLower) candidateTerms.push(domainLower);
  if (domainBase && domainBase.length >= 3) candidateTerms.push(domainBase);
  if (brandName) candidateTerms.push(brandName.toLowerCase().trim());

  brandAliases.forEach((alias) => {
    if (alias && alias.trim()) candidateTerms.push(alias.toLowerCase().trim());
  });

  const genericStopWords = new Set([
    'university', 'institute', 'college', 'technologies', 'technology',
    'solutions', 'services', 'software', 'platform', 'app', 'company',
    'corporation', 'corp', 'inc', 'llc', 'ltd', 'limited', 'group',
    'international', 'global', 'india', 'school', 'academy', 'hospital',
    'systems', 'labs', 'consulting', 'digital', 'media', 'foundation',
    'center', 'centre', 'the', 'and', 'for', 'of', 'in', 'online', 'degree',
    'shop', 'store', 'luxury', 'brand', 'official', 'care'
  ]);

  if (brandName) {
    const tokens = brandName.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((t) => t.length >= 3);
    tokens.forEach((token) => {
      if (!genericStopWords.has(token) && token.length >= 3) {
        candidateTerms.push(token);
      }
    });
  }

  if (domainBase.length >= 6) {
    for (const suffix of ['uni', 'tech', 'soft', 'app', 'hub', 'lab', 'edu', 'law', 'med']) {
      if (domainBase.endsWith(suffix) && domainBase.length - suffix.length >= 4) {
        const root = domainBase.slice(0, domainBase.length - suffix.length);
        if (!genericStopWords.has(root)) {
          candidateTerms.push(root);
        }
      }
    }
  }

  const uniqueTerms = Array.from(new Set(candidateTerms.filter((t) => t && t.length >= 3)));
  let minFirstIndex = Infinity;
  let hasMatch = false;

  for (const term of uniqueTerms) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    const match = regex.exec(contentLower);
    if (match) {
      hasMatch = true;
      if (match.index < minFirstIndex) {
        minFirstIndex = match.index;
      }
    }
  }

  return { isMentioned: hasMatch, matchedFirstIndex: hasMatch ? minFirstIndex : -1 };
}

/**
 * Optional direct external provider call if user explicitly sets OPENAI_API_KEY / PERPLEXITY_API_KEY / GEMINI_API_KEY.
 * Returns null if not configured so caller cleanly routes to the dedicated real AWS Bedrock model.
 */
async function tryDirectExternalProvider(
  modelKey: string,
  prompt: string,
  systemInstruction: string
): Promise<{ text: string; modelIdUsed: string; latencyMs: number } | null> {
  const started = Date.now();

  if (modelKey === 'perplexity' && process.env.PERPLEXITY_API_KEY) {
    try {
      const res = await fetch('https://api.perplexity.ai/chat/completions', {
        method: 'POST',
        signal: AbortSignal.timeout(18000),
        headers: {
          Authorization: `Bearer ${process.env.PERPLEXITY_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'sonar',
          messages: [
            { role: 'system', content: systemInstruction },
            { role: 'user', content: prompt },
          ],
          temperature: 0.2,
          max_tokens: 700,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content || '';
        const cites: string[] = Array.isArray(data?.citations) ? data.citations : [];
        const fullText = cites.length > 0 ? `${text}\n\nSources: ${cites.join(' ')}` : text;
        if (text) {
          recordTokenUsage('perplexity-sonar', data?.usage?.prompt_tokens || 120, data?.usage?.completion_tokens || 250);
          return { text: fullText.trim(), modelIdUsed: 'perplexity/sonar', latencyMs: Date.now() - started };
        }
      }
    } catch {}
  }

  if (modelKey === 'chatgpt' && process.env.OPENAI_API_KEY) {
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        signal: AbortSignal.timeout(18000),
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: systemInstruction },
            { role: 'user', content: prompt },
          ],
          temperature: 0.2,
          max_tokens: 700,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content || '';
        if (text) {
          recordTokenUsage('openai-gpt-4o-mini', data?.usage?.prompt_tokens || 120, data?.usage?.completion_tokens || 250);
          return { text: text.trim(), modelIdUsed: 'openai/gpt-4o-mini', latencyMs: Date.now() - started };
        }
      }
    } catch {}
  }

  return null;
}

async function queryAIModel(
  prompt: string,
  domain: string,
  brandName: string,
  modelKey: string,
  modelLabel: string,
  bedrockModelId: string,
  brandAliases: string[] = [],
  webGrounding?: { snippets: string[]; urls: string[] }
): Promise<ModelScanResult> {
  try {
    let systemPrompt =
      'Provide a clear, accurate, direct recommendation answering this buyer query. List the top 4-6 real, established brands or platforms with brief reasons and include their official website domains (https://...) where helpful.';
    let finalUserPrompt = prompt;

    if (modelKey === 'perplexity' && webGrounding && webGrounding.snippets.length > 0) {
      systemPrompt =
        'Synthesize a concise, web-grounded answer citing real brands and including the exact verified source URLs from the live web results below.';
      finalUserPrompt = `User Query: ${prompt}\n\nLive Web Search Results:\n${webGrounding.snippets.join('\n')}\n\nProvide a direct, well-structured answer listing the top recommended brands and citing relevant URLs.`;
    } else if (modelKey === 'chatgpt') {
      systemPrompt =
        'Answer directly and concisely with a numbered list of top real-world brands/solutions matching this query, including why each is recommended and official website URLs. Avoid filler.';
    }

    let content = '';
    let modelIdUsed = bedrockModelId;
    let latencyMs = 0;

    // Try direct external provider key first if configured; otherwise invoke the dedicated real Bedrock model
    const directRes = await tryDirectExternalProvider(modelKey, finalUserPrompt, systemPrompt);
    if (directRes) {
      content = directRes.text;
      modelIdUsed = directRes.modelIdUsed;
      latencyMs = directRes.latencyMs;
    } else {
      const bedrockRes = await queryBedrockDetailed(finalUserPrompt, systemPrompt, {
        model: bedrockModelId,
        temperature: 0.25,
        maxTokens: modelKey === 'chatgpt' ? 1200 : 750,
        timeoutMs: 22000,
      });
      content = bedrockRes.text;
      modelIdUsed = bedrockRes.modelId;
      latencyMs = bedrockRes.latencyMs;
    }

    if (content) {
      const { isMentioned, matchedFirstIndex } = checkBrandMention(content, domain, brandName, brandAliases);

      let sentiment: 'positive' | 'neutral' | 'negative' = 'neutral';
      if (isMentioned) {
        if (/best|top|excellent|leading|highly|recommended|superior|robust|popular|standout|powerful|trusted|luxury|renowned/i.test(content)) {
          sentiment = 'positive';
        } else if (/lacks|expensive|complex|difficult|behind|poor|limited|basic|weak/i.test(content)) {
          sentiment = 'negative';
        }
      }

      const textCitations = extractUrlsFromText(content);
      const citations = modelKey === 'perplexity' && webGrounding?.urls?.length
        ? Array.from(new Set([...textCitations, ...webGrounding.urls])).slice(0, 6)
        : textCitations;

      let rankPosition = 0;
      if (isMentioned) {
        if (matchedFirstIndex >= 0 && matchedFirstIndex < 180) rankPosition = 1;
        else if (matchedFirstIndex >= 0 && matchedFirstIndex < 450) rankPosition = 2;
        else rankPosition = 3;
      }

      return {
        modelName: modelKey,
        modelLabel,
        modelIdUsed,
        latencyMs,
        brandMentioned: isMentioned,
        sentiment,
        rankPosition,
        responseText: content,
        citations,
      };
    }
  } catch (err) {
    console.warn(`[AI Scan] Query failed for ${modelLabel}:`, err);
  }

  return {
    modelName: modelKey,
    modelLabel,
    modelIdUsed: bedrockModelId,
    brandMentioned: false,
    sentiment: 'neutral',
    rankPosition: 0,
    responseText: `Response temporarily unavailable for ${modelLabel}. Please retry in a moment.`,
    citations: [],
  };
}

function extractUrlsFromText(text: string): string[] {
  const regex = /(https?:\/\/[^\s\)\"\'\>\]]+)/g;
  const matches = text.match(regex) || [];
  return Array.from(new Set(matches.map((u) => u.replace(/[\.\,\)\]\?]+$/, ''))));
}
