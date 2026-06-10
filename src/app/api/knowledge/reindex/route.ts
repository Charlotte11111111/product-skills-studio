import { NextResponse } from "next/server";
import { indexKnowledgeBase } from "@/rag/indexer";
import { isUsingLocalEmbeddings } from "@/rag/embedder";

export async function POST() {
  try {
    const result = await indexKnowledgeBase();
    return NextResponse.json({
      ...result,
      embeddingMode: isUsingLocalEmbeddings() ? "local" : "openai",
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: {
          code: "RAG_INDEX_ERROR",
          message: error instanceof Error ? error.message : "索引失败",
        },
      },
      { status: 500 }
    );
  }
}
