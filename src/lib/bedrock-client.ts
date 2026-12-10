/**
 * TangentCore Unified AWS Bedrock Multi-Model AI Client
 * Routes intelligence across distinct real foundation models available on the configured
 * AWS Bedrock Bearer Key (Claude Sonnet 4.5, OpenAI GPT-OSS 120B, DeepSeek V3,
 * Google Gemma 3 27B, Mistral Large 3, Amazon Nova Pro/Lite, Qwen 3 32B),
 * with optional direct provider passthrough when OPENAI_API_KEY / PERPLEXITY_API_KEY / GEMINI_API_KEY exist.
 */

export const BEDROCK_MODELS = {
  CLAUDE_SONNET: 'global.anthropic.claude-sonnet-4-5-20250929-v1:0',
  CLAUDE_HAIKU: 'global.anthropic.claude-haiku-4-5-20251001-v1:0',
  OPENAI_GPT: 'openai.gpt-oss-120b-1:0',
  OPENAI_GPT_MINI: 'openai.gpt-oss-20b-1:0',
  DEEPSEEK_V3: 'deepseek.v3-v1:0',
  GOOGLE_GEMMA: 'google.gemma-3-27b-it',
  MISTRAL_LARGE: 'mistral.mistral-large-3-675b-instruct',
  QWEN_32B: 'qwen.qwen3-32b-v1:0',
  NOVA_PRO: 'apac.amazon.nova-pro-v1:0',
  NOVA_LITE: 'apac.amazon.nova-lite-v1:0',
  NOVA_CANVAS: 'amazon.nova-canvas-v1:0',
} as const;

export interface AIOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
  provider?: 'bedrock' | 'auto';
  disableFailover?: boolean;
}

export type GeminiOptions = AIOptions;

export interface BedrockDetailedResult {
  text: string;
  modelId: string;
  displayName: string;
  latencyMs: number;
  inputTokens: number;
  outputTokens: number;
}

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

export function getModelDisplayName(modelId: string): string {
  const cleanModel = modelId.toLowerCase();
  if (cleanModel.includes('sonnet')) return 'Claude Sonnet 4.5 (Bedrock)';
  if (cleanModel.includes('haiku')) return 'Claude Haiku 4.5 (Bedrock)';
  if (cleanModel.includes('gpt-oss-120b')) return 'OpenAI GPT 120B (Bedrock)';
  if (cleanModel.includes('gpt-oss-20b')) return 'OpenAI GPT 20B (Bedrock)';
  if (cleanModel.includes('deepseek')) return 'DeepSeek V3 (Bedrock)';
  if (cleanModel.includes('gemma')) return 'Google Gemma 3 27B (Bedrock)';
  if (cleanModel.includes('mistral')) return 'Mistral Large 3 (Bedrock)';
  if (cleanModel.includes('qwen')) return 'Qwen 3 32B (Bedrock)';
  if (cleanModel.includes('nova-pro')) return 'Amazon Nova Pro (Bedrock)';
  if (cleanModel.includes('nova-lite')) return 'Amazon Nova Lite (Bedrock)';
  if (cleanModel.includes('llama')) return 'Meta Llama (Bedrock)';
  return modelId;
}

export function recordTokenUsage(modelId: string, inputTokens: number, outputTokens: number) {
  const cleanModel = modelId.toLowerCase();

  let inRate = 0.000003; // Claude Sonnet default ($3.00 / 1M)
  let outRate = 0.000015; // ($15.00 / 1M)

  if (cleanModel.includes('haiku')) {
    inRate = 0.0000008;
    outRate = 0.000004;
  } else if (cleanModel.includes('gpt-oss')) {
    inRate = 0.00000015;
    outRate = 0.0000006;
  } else if (cleanModel.includes('deepseek')) {
    inRate = 0.00000135;
    outRate = 0.0000054;
  } else if (cleanModel.includes('gemma')) {
    inRate = 0.00000023;
    outRate = 0.00000038;
  } else if (cleanModel.includes('mistral')) {
    inRate = 0.000002;
    outRate = 0.000006;
  } else if (cleanModel.includes('qwen')) {
    inRate = 0.00000015;
    outRate = 0.0000006;
  } else if (cleanModel.includes('nova-lite')) {
    inRate = 0.00000006;
    outRate = 0.00000024;
  } else if (cleanModel.includes('nova-pro')) {
    inRate = 0.0000008;
    outRate = 0.0000032;
  }

  const callCostUsd = inputTokens * inRate + outputTokens * outRate;
  activeSessionUsage.inputTokens += inputTokens;
  activeSessionUsage.outputTokens += outputTokens;
  activeSessionUsage.totalTokens += inputTokens + outputTokens;
  activeSessionUsage.costUsd += callCostUsd;
  activeSessionUsage.costInr = activeSessionUsage.costUsd * 87.0;

  const displayName = getModelDisplayName(modelId);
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
  const raw = (requestedModel || envDefault || BEDROCK_MODELS.CLAUDE_SONNET).trim();

  // Preserve explicit foundation/inference profile IDs
  if (
    raw.startsWith('openai.') ||
    raw.startsWith('deepseek.') ||
    raw.startsWith('google.') ||
    raw.startsWith('mistral.') ||
    raw.startsWith('qwen.') ||
    raw.startsWith('global.') ||
    raw.startsWith('apac.') ||
    raw.startsWith('us.')
  ) {
    return raw;
  }

  if (raw.includes('haiku')) return BEDROCK_MODELS.CLAUDE_HAIKU;
  if (raw.includes('claude')) return BEDROCK_MODELS.CLAUDE_SONNET;
  if (raw.startsWith('amazon.nova') && !raw.includes('canvas')) {
    return `apac.${raw}`;
  }
  return raw;
}

/**
 * Extract plain assistant text from Converse content blocks,
 * properly skipping `reasoningContent` blocks emitted by reasoning models (e.g. openai.gpt-oss-120b-1:0).
 */
function extractConverseText(data: any): string {
  const blocks = data?.output?.message?.content;
  if (Array.isArray(blocks)) {
    const texts = blocks
      .map((block: any) => (typeof block?.text === 'string' ? block.text : ''))
      .filter(Boolean);
    if (texts.length > 0) {
      return texts.join('\n').trim();
    }
  }
  const single = data?.output?.message?.content?.[0]?.text;
  return typeof single === 'string' ? single.trim() : '';
}

/**
 * Invoke AWS Bedrock model using the configured Bedrock Bearer Key and return text + metadata.
 */
export async function queryBedrockDetailed(
  prompt: string,
  systemInstruction?: string,
  options: AIOptions = {}
): Promise<BedrockDetailedResult> {
  const apiKey = getBedrockApiKey();
  const modelId = normalizeBedrockModelId(options.model);
  if (!apiKey) {
    return {
      text: '',
      modelId,
      displayName: getModelDisplayName(modelId),
      latencyMs: 0,
      inputTokens: 0,
      outputTokens: 0,
    };
  }

  const region = process.env.BEDROCK_REGION || process.env.AWS_REGION || DEFAULT_BEDROCK_REGION;
  const temperature = options.temperature ?? 0.25;
  const maxTokens = options.maxTokens ?? 2400;
  const timeoutMs = options.timeoutMs ?? 35000;
  const startedAt = Date.now();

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
      const outputText = extractConverseText(data);
      const usage = data?.usage;
      const inTokens = usage?.inputTokens || Math.round(prompt.length / 4);
      const outTokens = usage?.outputTokens || Math.round(outputText.length / 4);
      const latencyMs = data?.metrics?.latencyMs || (Date.now() - startedAt);
      recordTokenUsage(modelId, inTokens, outTokens);
      if (outputText) {
        return {
          text: outputText,
          modelId,
          displayName: getModelDisplayName(modelId),
          latencyMs,
          inputTokens: inTokens,
          outputTokens: outTokens,
        };
      }
    } else {
      const errText = await res.text().catch(() => '');
      console.warn(`[Bedrock Converse] ${modelId} (${region}) -> ${res.status}: ${errText.slice(0, 220)}`);

      if (!options.disableFailover && (res.status === 400 || res.status === 403 || res.status === 404 || res.status === 429)) {
        if (modelId.includes('claude')) {
          return queryBedrockDetailed(prompt, systemInstruction, { ...options, model: BEDROCK_MODELS.NOVA_PRO });
        }
        if (modelId !== BEDROCK_MODELS.NOVA_LITE) {
          return queryBedrockDetailed(prompt, systemInstruction, {
            ...options,
            model: BEDROCK_MODELS.NOVA_LITE,
            disableFailover: true,
          });
        }
      }
    }
  } catch (err: any) {
    console.warn(`[Bedrock Converse] ${modelId} request failed: ${err?.message || err}`);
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
        extractConverseText(data) ||
        data?.generation ||
        data?.content?.[0]?.text ||
        data?.results?.[0]?.outputText ||
        '';
      if (text) {
        const cleanText = String(text).trim();
        return {
          text: cleanText,
          modelId,
          displayName: getModelDisplayName(modelId),
          latencyMs: Date.now() - startedAt,
          inputTokens: Math.round(prompt.length / 4),
          outputTokens: Math.round(cleanText.length / 4),
        };
      }
    }
  } catch (err: any) {
    console.warn(`[Bedrock Invoke] Fallback failed: ${err?.message || err}`);
  }

  return {
    text: '',
    modelId,
    displayName: getModelDisplayName(modelId),
    latencyMs: Date.now() - startedAt,
    inputTokens: 0,
    outputTokens: 0,
  };
}

/**
 * Invoke AWS Bedrock model and return plain response text.
 */
export async function queryBedrock(
  prompt: string,
  systemInstruction?: string,
  options: AIOptions = {}
): Promise<string> {
  const result = await queryBedrockDetailed(prompt, systemInstruction, options);
  return result.text;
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
