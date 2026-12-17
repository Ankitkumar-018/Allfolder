import { env } from '../../config/env.js';
import * as anthropicProvider from './providers/anthropicProvider.js';
import * as openaiProvider from './providers/openaiProvider.js';
import * as geminiProvider from './providers/geminiProvider.js';

const PROVIDERS = {
  anthropic: anthropicProvider,
  openai: openaiProvider,
  gemini: geminiProvider,
};

export function isAiConfigured() {
  return Boolean(env.ai.apiKey);
}

/**
 * The single entry point the rest of the app uses to call the LLM — provider-agnostic.
 * Returns null (never throws) when the AI provider is unavailable or errors, so every
 * caller must have a non-AI fallback. Core task tracking never depends on this succeeding.
 */
export async function generateInsight({ system, prompt, maxTokens }) {
  if (!isAiConfigured()) return null;

  const provider = PROVIDERS[env.ai.provider];
  if (!provider) {
    console.error(`[ai] Unknown AI_PROVIDER: ${env.ai.provider}`);
    return null;
  }

  try {
    const text = await provider.complete({ system, prompt, maxTokens });
    return text?.trim() || null;
  } catch (err) {
    console.error('[ai] generateInsight failed:', err.message);
    return null;
  }
}
