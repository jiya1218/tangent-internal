/**
 * TangentCore Unified AWS Bedrock AI Client (Claude Primary)
 * Routes all platform intelligence (AEO/GEO, SEO Fixes, Content, Outreach, Social, Brand, Media)
 * through a single AWS Bedrock API key with Claude Sonnet 4.5 as the primary engine
 * and automatic failover across Bedrock foundation models.
 */

export const BEDROCK_MODELS = {
  CLAUDE_SONNET: 'global.anthropic.claude-sonnet-4-5-20250929-v1:0',
  CLAUDE_HAIKU: 'global.anthropic.claude-haiku-4-5-20251001-v1:0',
  NOVA_PRO: 'apac.amazon.nova-pro-v1:0',
  NOVA_LITE: 'apac.amazon.nova-lite-v1:0',
  LLAMA_3_70B: 'meta.llama3-3-70b-instruct-v1:0',
  NOVA_CANVAS: 'amazon.nova-canvas-v1:0',
} as const;

export interface AIOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
  provider?: 'bedrock' | 'auto';
}

export type GeminiOptions = AIOptions;

export interface ScanUsageStats {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  costUsd: number;
  costInr: number;
  modelsUsed: string[];
}

const DEFAULT_BEDROCK_REGION = process.env.BEDROCK_REGION || process.env.AWS_REGION || 'ap-south-1';

let activeSessionUsage: ScanUsageStats = {
  inputTokens: 0,
  outputTokens: 0,
  totalTokens: 0,
  costUsd: 0,
  costInr: 0,
  modelsUsed: [],
};

export function resetScanUsage() {
  activeSessionUsage = {
    inputTokens: 0,
    outputTokens: 0,
    totalTokens: 0,
    costUsd: 0,
    costInr: 0,
    modelsUsed: [],
  };
}

export function getScanUsage(): ScanUsageStats {
  return {
    ...activeSessionUsage,
    costUsd: Number(activeSessionUsage.costUsd.toFixed(5)),
    costInr: Number((activeSessionUsage.costUsd * 87.0).toFixed(2)),
  };
}

export function recordTokenUsage(modelId: string, inputTokens: number, outputTokens: number) {
  const cleanModel = modelId.toLowerCase();

  let inRate = 0.000003; // Claude Sonnet default ($3.00 / 1M)
  let outRate = 0.000015; // ($15.00 / 1M)

  if (cleanModel.includes('haiku')) {
    inRate = 0.0000008;
    outRate = 0.000004;
  } else if (cleanModel.includes('nova-lite')) {
    inRate = 0.00000006;
    outRate = 0.00000024;
  } else if (cleanModel.includes('nova-pro')) {
    inRate = 0.0000008;
    outRate = 0.0000032;
  } else if (cleanModel.includes('llama')) {
    inRate = 0.00000072;
    outRate = 0.00000072;
  }

  const callCostUsd = inputTokens * inRate + outputTokens * outRate;
  activeSessionUsage.inputTokens += inputTokens;
  activeSessionUsage.outputTokens += outputTokens;
  activeSessionUsage.totalTokens += inputTokens + outputTokens;
  activeSessionUsage.costUsd += callCostUsd;
  activeSessionUsage.costInr = activeSessionUsage.costUsd * 87.0;

  const displayName = cleanModel.includes('sonnet')
    ? 'Claude Sonnet 4.5 (Bedrock)'
    : cleanModel.includes('haiku')
    ? 'Claude Haiku (Bedrock)'
    : cleanModel.includes('nova-pro')
    ? 'Amazon Nova Pro (Bedrock)'
    : cleanModel.includes('nova-lite')
    ? 'Amazon Nova Lite (Bedrock)'
    : cleanModel.includes('llama')
    ? 'Meta Llama 3.3 (Bedrock)'
    : modelId;

  if (!activeSessionUsage.modelsUsed.includes(displayName)) {
    activeSessionUsage.modelsUsed.push(displayName);
  }
}

export function getBedrockApiKey(): string {
  const raw = process.env.AWS_BEDROCK_API_KEY || process.env.BEDROCK_API_KEY || '';
  if (!raw || raw.includes('placeholder') || raw.includes('your-bedrock')) return '';
  return raw.trim();
}

export function normalizeBedrockModelId(requestedModel?: string): string {
  const envDefault = process.env.BEDROCK_DEFAULT_MODEL;
  const raw = requestedModel || envDefault || BEDROCK_MODELS.CLAUDE_SONNET;

  // Map generic/legacy claude names to global Claude Sonnet 4.5 profile on Bedrock
  if (raw.includes('haiku')) return BEDROCK_MODELS.CLAUDE_HAIKU;
  if (raw.includes('claude')) return BEDROCK_MODELS.CLAUDE_SONNET;
  if (raw.startsWith('amazon.nova') && !raw.includes('canvas') && !raw.startsWith('apac.') && !raw.startsWith('us.')) {
    return `apac.${raw}`;
  }
  return raw;
}

/**
 * Invoke AWS Bedrock model using the single Bedrock Bearer Key.
 * Primary: Claude Sonnet 4.5 via Converse API, with automatic Bedrock failover.
 */
export async function queryBedrock(
  prompt: string,
  systemInstruction?: string,
  options: AIOptions = {}
): Promise<string> {
  const apiKey = getBedrockApiKey();
  if (!apiKey) {
    return '';
  }

  const region = process.env.BEDROCK_REGION || process.env.AWS_REGION || DEFAULT_BEDROCK_REGION;
  const modelId = normalizeBedrockModelId(options.model);
  const temperature = options.temperature ?? 0.25;
  const maxTokens = options.maxTokens ?? 2400;
  const timeoutMs = options.timeoutMs ?? 35000;

  const converseUrl = `https://bedrock-runtime.${region}.amazonaws.com/model/${modelId}/converse`;
  const converseBody: Record<string, unknown> = {
    messages: [{ role: 'user', content: [{ text: prompt }] }],
    inferenceConfig: {
      temperature,
      maxTokens,
    },
  };
  if (systemInstruction) {
    converseBody.system = [{ text: systemInstruction }];
  }

  try {
    const res = await fetch(converseUrl, {
      method: 'POST',
      signal: AbortSignal.timeout(timeoutMs),
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(converseBody),
    });

    if (res.ok) {
      const data = await res.json();
      const outputText = data?.output?.message?.content?.[0]?.text;
      const usage = data?.usage;
      const inTokens = usage?.inputTokens || Math.round(prompt.length / 4);
      const outTokens = usage?.outputTokens || Math.round((outputText || '').length / 4);
      recordTokenUsage(modelId, inTokens, outTokens);
      if (outputText) return String(outputText).trim();
    } else {
      const errText = await res.text().catch(() => '');
      console.warn(`[Bedrock Converse] ${modelId} (${region}) -> ${res.status}: ${errText.slice(0, 220)}`);

      if (res.status === 400 || res.status === 403 || res.status === 404 || res.status === 429) {
        if (modelId.includes('claude')) {
          return queryBedrock(prompt, systemInstruction, { ...options, model: BEDROCK_MODELS.NOVA_PRO });
        }
        if (modelId.includes('nova-pro')) {
          return queryBedrock(prompt, systemInstruction, { ...options, model: BEDROCK_MODELS.NOVA_LITE });
        }
      }
    }
  } catch (err: any) {
    console.warn(`[Bedrock Converse] Request failed: ${err?.message || err}`);
  }

  // Fallback to Bedrock /invoke API
  try {
    const invokeUrl = `https://bedrock-runtime.${region}.amazonaws.com/model/${modelId}/invoke`;
    let invokeBody: Record<string, unknown>;

    if (modelId.includes('anthropic.')) {
      invokeBody = {
        anthropic_version: 'bedrock-2023-05-31',
        max_tokens: maxTokens,
        temperature,
        messages: [{ role: 'user', content: [{ type: 'text', text: prompt }] }],
      };
      if (systemInstruction) invokeBody.system = systemInstruction;
    } else if (modelId.includes('meta.llama')) {
      invokeBody = {
        prompt: systemInstruction ? `${systemInstruction}\n\n${prompt}` : prompt,
        max_gen_len: maxTokens,
        temperature,
      };
    } else {
      invokeBody = {
        messages: [{ role: 'user', content: [{ text: prompt }] }],
        inferenceConfig: { temperature, max_new_tokens: maxTokens },
      };
      if (systemInstruction) invokeBody.system = [{ text: systemInstruction }];
    }

    const invokeRes = await fetch(invokeUrl, {
      method: 'POST',
      signal: AbortSignal.timeout(timeoutMs),
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(invokeBody),
    });

    if (invokeRes.ok) {
      const data = await invokeRes.json();
      const text =
        data?.output?.message?.content?.[0]?.text ||
        data?.generation ||
        data?.content?.[0]?.text ||
        data?.results?.[0]?.outputText ||
        '';
      if (text) return String(text).trim();
    }
  } catch (err: any) {
    console.warn(`[Bedrock Invoke] Fallback failed: ${err?.message || err}`);
  }

  return '';
}

/**
 * Primary Claude-first Bedrock query entrypoint for all TangentCore modules.
 */
export async function queryClaude(
  prompt: string,
  systemInstruction?: string,
  options: AIOptions = {}
): Promise<string> {
  return queryBedrock(prompt, systemInstruction, {
    ...options,
    model: options.model || BEDROCK_MODELS.CLAUDE_SONNET,
  });
}

export function extractJSONString(raw: string): string {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced && fenced[1]) {
    return fenced[1].trim();
  }

  const startArr = raw.indexOf('[');
  const startObj = raw.indexOf('{');

  if (startArr !== -1 && (startObj === -1 || startArr < startObj)) {
    const endArr = raw.lastIndexOf(']');
    if (endArr !== -1) return raw.substring(startArr, endArr + 1);
  }

  if (startObj !== -1) {
    const endObj = raw.lastIndexOf('}');
    if (endObj !== -1) return raw.substring(startObj, endObj + 1);
  }

  return raw.replace(/```json/g, '').replace(/```/g, '').trim();
}

export async function queryClaudeJSON<T = any>(
  prompt: string,
  systemInstruction?: string,
  options: AIOptions = {}
): Promise<T | null> {
  const raw = await queryClaude(prompt, systemInstruction, options);
  if (!raw) return null;

  try {
    const cleaned = extractJSONString(raw);
    return JSON.parse(cleaned) as T;
  } catch (err) {
    console.warn('[Bedrock JSON] Parse error:', raw.slice(0, 240), err);
    return null;
  }
}

/**
 * Generate a branded high-res image via AWS Bedrock (Nova Canvas) with graceful SVG data-URI fallback
 * so Media Studio works reliably even when image model access is restricted on the Bedrock key.
 */
export async function generateBedrockBrandVisual(params: {
  prompt: string;
  brandName: string;
  primaryColor?: string;
  width?: number;
  height?: number;
}): Promise<{ url: string; provider: 'bedrock-nova-canvas' | 'tangentcore-vector-studio' }> {
  const apiKey = getBedrockApiKey();
  const region = process.env.BEDROCK_MEDIA_REGION || 'us-east-1';
  const width = params.width || 1024;
  const height = params.height || 1024;

  if (apiKey) {
    try {
      const invokeUrl = `https://bedrock-runtime.${region}.amazonaws.com/model/${BEDROCK_MODELS.NOVA_CANVAS}/invoke`;
      const res = await fetch(invokeUrl, {
        method: 'POST',
        signal: AbortSignal.timeout(35000),
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          taskType: 'TEXT_IMAGE',
          textToImageParams: {
            text: `${params.prompt}. Brand aesthetic: ${params.brandName}, luxury editorial studio lighting, clean composition.`,
          },
          imageGenerationConfig: {
            numberOfImages: 1,
            width,
            height,
            cfgScale: 7.5,
          },
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const b64 = data?.images?.[0];
        if (b64) {
          return {
            url: `data:image/png;base64,${b64}`,
            provider: 'bedrock-nova-canvas',
          };
        }
      }
    } catch (err: any) {
      console.warn('[Bedrock Media] Nova Canvas unavailable, using studio SVG fallback:', err?.message || err);
    }
  }

  // Deterministic luxury SVG visual fallback matching TangentCore Bronze & Champagne palette
  const safeBrand = params.brandName.replace(/[<>&"']/g, '');
  const safePrompt = params.prompt.slice(0, 88).replace(/[<>&"']/g, '');
  const accent = /^#[0-9a-fA-F]{3,8}$/.test(params.primaryColor || '') ? params.primaryColor! : '#C7A15A';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 1080 1080">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#08090B"/>
        <stop offset="55%" stop-color="#15171C"/>
        <stop offset="100%" stop-color="#0E1014"/>
      </linearGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#F5E8C7"/>
        <stop offset="50%" stop-color="${accent}"/>
        <stop offset="100%" stop-color="#B87333"/>
      </linearGradient>
    </defs>
    <rect width="1080" height="1080" fill="url(#bg)"/>
    <circle cx="840" cy="220" r="280" fill="${accent}" opacity="0.14"/>
    <circle cx="220" cy="860" r="320" fill="#B87333" opacity="0.14"/>
    <rect x="72" y="72" width="936" height="936" rx="48" fill="none" stroke="url(#gold)" stroke-opacity="0.35" stroke-width="2"/>
    <text x="120" y="180" fill="${accent}" font-family="sans-serif" font-size="28" font-weight="700" letter-spacing="6">TANGENTCORE VISUAL STUDIO</text>
    <text x="120" y="470" fill="#F6F6F4" font-family="sans-serif" font-size="72" font-weight="800">${safeBrand || 'Agency Brand'}</text>
    <text x="120" y="555" fill="#B7B7B5" font-family="sans-serif" font-size="32" font-weight="500">${safePrompt}</text>
    <rect x="120" y="880" width="320" height="56" rx="18" fill="url(#gold)"/>
    <text x="160" y="917" fill="#111111" font-family="sans-serif" font-size="22" font-weight="800">AI VISIBILITY READY</text>
  </svg>`;

  return {
    url: `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`,
    provider: 'tangentcore-vector-studio',
  };
}
