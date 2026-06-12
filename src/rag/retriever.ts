import { searchLocalKnowledge } from "./local-vector-store";
import type { RetrievalResult } from "./types";

export type { RetrievalResult } from "./types";

export async function retrieveKnowledge(options: {
  query: string;
  categories?: string[];
  topK?: number;
}): Promise<RetrievalResult[]> {
  try {
    return await searchLocalKnowledge(options);
  } catch (error) {
    console.error("[RAG] retrieveKnowledge failed:", error);
    return [];
  }
}

export function formatRagContext(results: RetrievalResult[]): string {
  if (results.length === 0) return "";

  return results
    .map(
      (r, i) =>
        `### 参考 ${i + 1}: ${r.metadata.filename} (${r.metadata.category})\n${r.content}`
    )
    .join("\n\n---\n\n");
}
