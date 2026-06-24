// ============================================
// LLM Configuration — OpenAI via LangChain
// ============================================
// Production-ready OpenAI client with retry logic and configuration.

import { ChatOpenAI } from "@langchain/openai";

// ────────────────────────────────────────────
// Model Configuration
// ────────────────────────────────────────────

const TEMPERATURE = 0.3; // Low temp for analytical, consistent outputs
const MAX_TOKENS = 4096;
const MAX_RETRIES = 3;
const REQUEST_TIMEOUT = 60000; // 60 seconds

// ────────────────────────────────────────────
// Singleton LLM Instance
// ────────────────────────────────────────────

let llmInstance: ChatOpenAI | null = null;

/**
 * Get or create the singleton ChatOpenAI instance.
 * Uses lazy initialization to avoid errors during module loading.
 */
export function getLLM(): ChatOpenAI {
  if (!llmInstance) {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      throw new Error(
        "OPENAI_API_KEY is not configured. Please add it to your .env.local file."
      );
    }

    const isOpenRouter = apiKey.startsWith("sk-or-");
    const baseURL = isOpenRouter ? "https://openrouter.ai/api/v1" : undefined;
    const defaultModel = isOpenRouter ? "openai/gpt-4o" : "gpt-4o";
    const model = process.env.OPENAI_MODEL || defaultModel;

    llmInstance = new ChatOpenAI({
      modelName: model,
      temperature: TEMPERATURE,
      maxTokens: MAX_TOKENS,
      maxRetries: MAX_RETRIES,
      timeout: REQUEST_TIMEOUT,
      openAIApiKey: apiKey,
      configuration: baseURL ? { baseURL } : undefined,
    });
  }

  return llmInstance;
}

/**
 * Create a new LLM instance with custom settings (e.g., higher temperature for creative tasks).
 */
export function createLLM(overrides?: {
  temperature?: number;
  maxTokens?: number;
  modelName?: string;
}): ChatOpenAI {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured.");
  }

  const isOpenRouter = apiKey.startsWith("sk-or-");
  const baseURL = isOpenRouter ? "https://openrouter.ai/api/v1" : undefined;
  const defaultModel = isOpenRouter ? "openai/gpt-4o" : "gpt-4o";
  const model = overrides?.modelName || process.env.OPENAI_MODEL || defaultModel;

  return new ChatOpenAI({
    modelName: model,
    temperature: overrides?.temperature ?? TEMPERATURE,
    maxTokens: overrides?.maxTokens ?? MAX_TOKENS,
    maxRetries: MAX_RETRIES,
    timeout: REQUEST_TIMEOUT,
    openAIApiKey: apiKey,
    configuration: baseURL ? { baseURL } : undefined,
  });
}

/**
 * Reset the singleton instance (useful for testing).
 */
export function resetLLM(): void {
  llmInstance = null;
}
