import { OpenAIEmbeddings } from "@langchain/openai";
import { formatAIError } from "@/lib/ai/client";
import {
  localEmbedQuery,
  localEmbedTexts,
} from "./local-embedder";

let embedder: OpenAIEmbeddings | null = null;
let usingLocalFallback = false;

function shouldUseLocalOnly(): boolean {
  return (
    process.env.EMBEDDING_PROVIDER === "local" || shouldSkipRemoteEmbeddings()
  );
}

function shouldSkipRemoteEmbeddings(): boolean {
  if (process.env.OPENAI_EMBEDDING_BASE_URL) return false;

  const baseURL = process.env.OPENAI_BASE_URL ?? "";
  return /wuzuapi\.com/i.test(baseURL);
}

function shouldAutoFallback(): boolean {
  const mode = process.env.EMBEDDING_FALLBACK ?? "auto";
  return mode === "auto" || mode === "local";
}

export function isUsingLocalEmbeddings(): boolean {
  return shouldUseLocalOnly() || usingLocalFallback;
}

export function getEmbedder(): OpenAIEmbeddings {
  if (!embedder) {
    const baseURL =
      process.env.OPENAI_EMBEDDING_BASE_URL || process.env.OPENAI_BASE_URL;

    embedder = new OpenAIEmbeddings({
      modelName: process.env.OPENAI_EMBEDDING_MODEL || "text-embedding-3-small",
      openAIApiKey: process.env.OPENAI_API_KEY,
      maxRetries: 1,
      ...(baseURL ? { configuration: { baseURL } } : {}),
    });
  }
  return embedder;
}

function formatEmbeddingError(error: unknown): string {
  const message = formatAIError(error);

  if (/503|temporarily unavailable|unavailable/i.test(message)) {
    return `${message}。当前代理（如 wuzuapi）通常不支持 Embedding，请在 .env.local 设置 EMBEDDING_PROVIDER=local 使用本地回退，或为 Embedding 单独配置 OPENAI_EMBEDDING_BASE_URL（如官方 OpenAI）。`;
  }

  if (/401|403|authentication|unauthorized/i.test(message)) {
    return `${message}。请检查 OPENAI_API_KEY，或为 Embedding 配置独立的 OPENAI_EMBEDDING_BASE_URL。`;
  }

  return message;
}

async function embedTextsWithOpenAI(texts: string[]): Promise<number[][]> {
  const embedding = getEmbedder();
  return embedding.embedDocuments(texts);
}

async function embedQueryWithOpenAI(text: string): Promise<number[]> {
  const embedding = getEmbedder();
  return embedding.embedQuery(text);
}

export async function embedTexts(texts: string[]): Promise<number[][]> {
  if (shouldUseLocalOnly()) {
    usingLocalFallback = true;
    return localEmbedTexts(texts);
  }

  try {
    usingLocalFallback = false;
    return await embedTextsWithOpenAI(texts);
  } catch (error) {
    if (shouldAutoFallback()) {
      console.warn(
        "[embedder] OpenAI embedding failed, using local fallback:",
        error instanceof Error ? error.message : error
      );
      usingLocalFallback = true;
      return localEmbedTexts(texts);
    }

    throw new Error(formatEmbeddingError(error));
  }
}

export async function embedQuery(text: string): Promise<number[]> {
  if (shouldUseLocalOnly() || usingLocalFallback) {
    return localEmbedQuery(text);
  }

  try {
    return await embedQueryWithOpenAI(text);
  } catch (error) {
    if (shouldAutoFallback()) {
      console.warn(
        "[embedder] OpenAI embedding failed, using local fallback:",
        error instanceof Error ? error.message : error
      );
      usingLocalFallback = true;
      return localEmbedQuery(text);
    }

    throw new Error(formatEmbeddingError(error));
  }
}
