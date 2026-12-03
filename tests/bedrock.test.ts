import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  BEDROCK_MODELS,
  normalizeBedrockModelId,
  extractJSONString,
  queryClaude,
  queryClaudeJSON,
  generateBedrockBrandVisual,
  resetScanUsage,
  getScanUsage,
} from '../src/lib/bedrock-client.ts';

const originalFetch = globalThis.fetch;
const originalBedrockKey = process.env.AWS_BEDROCK_API_KEY;

describe('TangentCore AWS Bedrock Claude Client', () => {
  afterEach(() => {
    globalThis.fetch = originalFetch;
    if (originalBedrockKey === undefined) {
      delete process.env.AWS_BEDROCK_API_KEY;
    } else {
      process.env.AWS_BEDROCK_API_KEY = originalBedrockKey;
    }
    resetScanUsage();
  });

  it('routes Claude requests to global Claude Sonnet 4.5 inference profile', () => {
    assert.equal(normalizeBedrockModelId('claude-3-5-sonnet'), BEDROCK_MODELS.CLAUDE_SONNET);
    assert.equal(normalizeBedrockModelId('claude-haiku'), BEDROCK_MODELS.CLAUDE_HAIKU);
    assert.equal(normalizeBedrockModelId('amazon.nova-pro-v1:0'), 'apac.amazon.nova-pro-v1:0');
  });

  it('extracts JSON cleanly from fenced LLM output', () => {
    const raw = 'Here is the result:\n```json\n{"score": 92, "brand": "TangentCore"}\n```';
    assert.equal(extractJSONString(raw), '{"score": 92, "brand": "TangentCore"}');
  });

  it('queries Bedrock Converse API with Bearer token and tracks token telemetry', async () => {
    process.env.AWS_BEDROCK_API_KEY = 'test-bedrock-bearer-key';
    resetScanUsage();

    let calledUrl = '';
    let authHeader = '';
    globalThis.fetch = (async (url: string | URL, init?: RequestInit) => {
      calledUrl = String(url);
      authHeader = (init?.headers as Record<string, string>)?.Authorization || '';
      return new Response(
        JSON.stringify({
          output: { message: { content: [{ text: '{"ok": true, "engine": "claude"}' }] } },
          usage: { inputTokens: 120, outputTokens: 45 },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }) as typeof fetch;

    const parsed = await queryClaudeJSON<{ ok: boolean; engine: string }>('Test prompt');
    assert.ok(calledUrl.includes(BEDROCK_MODELS.CLAUDE_SONNET));
    assert.equal(authHeader, 'Bearer test-bedrock-bearer-key');
    assert.deepEqual(parsed, { ok: true, engine: 'claude' });

    const usage = getScanUsage();
    assert.equal(usage.inputTokens, 120);
    assert.equal(usage.outputTokens, 45);
    assert.ok(usage.modelsUsed.includes('Claude Sonnet 4.5 (Bedrock)'));
  });

  it('fails over from Claude to Nova Pro when Bedrock returns 429 rate limit', async () => {
    process.env.AWS_BEDROCK_API_KEY = 'test-bedrock-bearer-key';
    const modelsHit: string[] = [];

    globalThis.fetch = (async (url: string | URL) => {
      const s = String(url);
      modelsHit.push(s);
      if (s.includes('claude')) {
        return new Response('Throttled', { status: 429 });
      }
      return new Response(
        JSON.stringify({
          output: { message: { content: [{ text: 'Fallback Nova response' }] } },
          usage: { inputTokens: 50, outputTokens: 20 },
        }),
        { status: 200 }
      );
    }) as typeof fetch;

    const text = await queryClaude('Failover test');
    assert.equal(text, 'Fallback Nova response');
    assert.ok(modelsHit[0].includes('claude'));
    assert.ok(modelsHit[1].includes('nova-pro'));
  });

  it('returns safe luxury SVG fallback visual when Bedrock image generation is unavailable', async () => {
    delete process.env.AWS_BEDROCK_API_KEY;
    const res = await generateBedrockBrandVisual({
      prompt: 'B2B <script> Campaign',
      brandName: 'Apex Agency',
      primaryColor: '#C7A15A',
    });
    assert.equal(res.provider, 'tangentcore-vector-studio');
    assert.ok(res.url.startsWith('data:image/svg+xml;base64,'));
    const decoded = Buffer.from(res.url.split(',')[1], 'base64').toString('utf8');
    assert.ok(!decoded.includes('<script>'));
    assert.ok(decoded.includes('Apex Agency'));
  });
});
