import { ChatAnthropic } from "@langchain/anthropic";
import { ChatOpenAI } from "@langchain/openai";
import type { BaseChatModel } from "@langchain/core/language_models/chat_models";

export type AIProvider = "anthropic" | "openai";

export function getAIProvider(): AIProvider {
  const provider = process.env.AI_PROVIDER as AIProvider;
  return provider === "openai" ? "openai" : "anthropic";
}

function getOpenAIConfig() {
  return {
    modelName: process.env.OPENAI_MODEL || process.env.AI_MODEL || "gpt-4o",
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: process.env.OPENAI_BASE_URL,
  };
}

function getAnthropicConfig() {
  return {
    modelName:
      process.env.ANTHROPIC_MODEL ||
      process.env.AI_MODEL ||
      "claude-3-5-sonnet-20241022",
    apiKey: process.env.ANTHROPIC_API_KEY,
    baseURL: process.env.ANTHROPIC_BASE_URL,
  };
}

export function createLLM(options?: {
  temperature?: number;
  maxTokens?: number;
}): BaseChatModel {
  const provider = getAIProvider();
  const temperature = options?.temperature ?? 0.7;
  const maxTokens = options?.maxTokens ?? 4096;

  if (provider === "openai") {
    const config = getOpenAIConfig();
    return new ChatOpenAI({
      modelName: config.modelName,
      temperature,
      maxTokens,
      openAIApiKey: config.apiKey,
      ...(config.baseURL
        ? { configuration: { baseURL: config.baseURL } }
        : {}),
    });
  }

  const config = getAnthropicConfig();
  return new ChatAnthropic({
    modelName: config.modelName,
    temperature,
    maxTokens,
    anthropicApiKey: config.apiKey,
    ...(config.baseURL ? { anthropicApiUrl: config.baseURL } : {}),
  });
}

export function createFastLLM(): BaseChatModel {
  const provider = getAIProvider();

  if (provider === "openai") {
    const config = getOpenAIConfig();
    return new ChatOpenAI({
      modelName: process.env.OPENAI_FAST_MODEL || "gpt-4o-mini",
      temperature: 0.5,
      maxTokens: 2048,
      openAIApiKey: config.apiKey,
      ...(config.baseURL
        ? { configuration: { baseURL: config.baseURL } }
        : {}),
    });
  }

  const config = getAnthropicConfig();
  return new ChatAnthropic({
    modelName:
      process.env.ANTHROPIC_FAST_MODEL || "claude-3-5-haiku-20241022",
    temperature: 0.5,
    maxTokens: 2048,
    anthropicApiKey: config.apiKey,
    ...(config.baseURL ? { anthropicApiUrl: config.baseURL } : {}),
  });
}

export function formatAIError(error: unknown): string {
  if (!(error instanceof Error)) return "未知错误";

  const message = error.message;
  const modelMatch = message.match(/no access to model ([^\s"]+)/);
  if (modelMatch) {
    const provider = getAIProvider();
    return `当前 API Key 无权访问模型 ${modelMatch[1]}。请在 .env.local 中设置 ${
      provider === "openai" ? "OPENAI_MODEL" : "ANTHROPIC_MODEL"
    } 为你有权限的模型，或切换 AI_PROVIDER。`;
  }

  try {
    const jsonStart = message.indexOf("{");
    if (jsonStart >= 0) {
      const parsed = JSON.parse(message.slice(jsonStart)) as {
        error?: { message?: string };
      };
      if (parsed.error?.message) return parsed.error.message;
    }
  } catch {
    // ignore parse errors
  }

  return message;
}
