/**
 * Backward-compatible AI client facade delegating exclusively to AWS Bedrock (Claude primary).
 * Preserves existing imports of `queryGemini` and `queryGeminiJSON` across TangentCore tools & analyzers.
 */

export {
  BEDROCK_MODELS,
  type AIOptions,
  type GeminiOptions,
  type ScanUsageStats,
  resetScanUsage,
  getScanUsage,
  recordTokenUsage,
  queryBedrock,
  queryClaude,
  queryClaudeJSON,
  generateBedrockBrandVisual,
} from './bedrock-client';

import { queryClaude, queryClaudeJSON, type AIOptions } from './bedrock-client';

export async function queryGemini(
  prompt: string,
  systemInstruction?: string,
  options: AIOptions = {}
): Promise<string> {
  return queryClaude(prompt, systemInstruction, options);
}

export async function queryGeminiJSON<T = any>(
  prompt: string,
  systemInstruction?: string,
  options: AIOptions = {}
): Promise<T | null> {
  return queryClaudeJSON<T>(prompt, systemInstruction, options);
}
