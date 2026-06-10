import { NextResponse } from "next/server";
import {
  CATEGORY_LABELS,
  getKnowledgeDocumentById,
  readKnowledgeDocumentContent,
} from "@/lib/knowledge/documents";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);

  const dbDoc = await getKnowledgeDocumentById(decodedId);
  if (dbDoc) {
    const result = await readKnowledgeDocumentContent(decodedId);
    if (!result) {
      return NextResponse.json(
        { error: { message: "文档不存在" } },
        { status: 404 }
      );
    }

    return NextResponse.json({
      id: result.doc.id,
      filename: result.doc.filename,
      category: result.doc.category,
      categoryLabel: CATEGORY_LABELS[result.doc.category] ?? result.doc.category,
      content: result.content,
      indexedAt: result.doc.indexedAt,
      chunkCount: result.doc.chunkCount,
    });
  }

  return NextResponse.json(
    { error: { message: "文档不存在，请先执行知识库索引" } },
    { status: 404 }
  );
}
