import { NextResponse } from "next/server";
import {
  CATEGORY_LABELS,
  listKnowledgeDocumentsFromDisk,
} from "@/lib/knowledge/documents";

export async function GET() {
  const documents = await listKnowledgeDocumentsFromDisk();

  return NextResponse.json({
    documents: documents.map((doc) => ({
      id: doc.id,
      filename: doc.filename,
      category: doc.category,
      categoryLabel: CATEGORY_LABELS[doc.category] ?? doc.category,
      filepath: doc.filepath.replace(/^.*knowledge-base[\\/]/, ""),
      chunkCount: doc.chunkCount,
      indexedAt: doc.indexedAt,
    })),
  });
}
