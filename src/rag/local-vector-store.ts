import { db } from "@/lib/db";
import { embedQuery } from "./embedder";
import { cosineSimilarity, parseEmbedding } from "./vector-math";
import type { RetrievalResult } from "./types";

export async function searchLocalKnowledge(options: {
  query: string;
  categories?: string[];
  topK?: number;
}): Promise<RetrievalResult[]> {
  const { query, categories, topK = 5 } = options;
  const queryEmbedding = await embedQuery(query);

  const chunks = await db.knowledgeChunk.findMany({
    where: categories?.length
      ? { document: { category: { in: categories } } }
      : undefined,
    include: {
      document: {
        select: { filename: true, category: true },
      },
    },
  });

  return chunks
    .map((chunk) => {
      const embedding = parseEmbedding(chunk.embedding);
      const score = cosineSimilarity(queryEmbedding, embedding);

      return {
        content: chunk.content || chunk.preview,
        metadata: {
          filename: chunk.document.filename,
          category: chunk.document.category,
          chunkIndex: chunk.chunkIndex,
        },
        score,
      };
    })
    .filter((item) => item.score > 0 && item.content.length > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}
