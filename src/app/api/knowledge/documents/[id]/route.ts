import fs from "fs/promises";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  CATEGORY_LABELS,
  deleteKnowledgeDocument,
  getKnowledgeDocumentById,
  readKnowledgeDocumentContent,
  resolveKnowledgeDocumentRef,
  updateKnowledgeDocument,
} from "@/lib/knowledge/documents";
import { indexKnowledgeDocument } from "@/rag/indexer";

const UpdateDocumentSchema = z.object({
  content: z.string().min(20).max(200000),
  filename: z.string().min(1).max(200).optional(),
  category: z.string().min(1).optional(),
  filepath: z.string().optional(),
  indexNow: z.boolean().optional(),
});

function buildDocumentResponse(
  resolved: NonNullable<Awaited<ReturnType<typeof resolveKnowledgeDocumentRef>>>,
  content: string,
  dbId?: string | null
) {
  return {
    id: dbId ?? resolved.dbId,
    filename: resolved.filename,
    category: resolved.category,
    categoryLabel: CATEGORY_LABELS[resolved.category] ?? resolved.category,
    content,
    filepath: resolved.filepath,
    indexedAt: resolved.indexedAt,
    chunkCount: resolved.chunkCount,
  };
}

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

    return NextResponse.json(
      buildDocumentResponse(
        {
          dbId: result.doc.id,
          filename: result.doc.filename,
          category: result.doc.category,
          filepath: result.doc.filepath,
          absolutePath: result.doc.filepath,
          indexedAt: result.doc.indexedAt,
          chunkCount: result.doc.chunkCount,
        },
        result.content,
        result.doc.id
      )
    );
  }

  const resolved = await resolveKnowledgeDocumentRef({ id: decodedId });
  if (!resolved) {
    return NextResponse.json(
      { error: { message: "文档不存在，请先执行知识库索引" } },
      { status: 404 }
    );
  }

  const content = await fs.readFile(resolved.absolutePath, "utf-8");

  return NextResponse.json(buildDocumentResponse(resolved, content));
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);
  const body = await request.json();
  const parsed = UpdateDocumentSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: { message: parsed.error.message } },
      { status: 400 }
    );
  }

  try {
    const updated = await updateKnowledgeDocument({
      id: decodedId,
      filepath: parsed.data.filepath,
      content: parsed.data.content,
      filename: parsed.data.filename,
      category: parsed.data.category,
    });

    let indexResult = { chunksCreated: 0, documentId: null as string | null };

    if (parsed.data.indexNow !== false) {
      indexResult = await indexKnowledgeDocument(
        updated.absolutePath,
        updated.category
      );
    }

    const resolved = await resolveKnowledgeDocumentRef({
      id: indexResult.documentId ?? undefined,
      filepath: updated.filepath,
    });

    return NextResponse.json({
      id: indexResult.documentId ?? resolved?.dbId ?? decodedId,
      filename: updated.filename,
      category: updated.category,
      categoryLabel: updated.categoryLabel,
      filepath: updated.filepath,
      indexed: parsed.data.indexNow !== false,
      chunksCreated: indexResult.chunksCreated,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: {
          message: error instanceof Error ? error.message : "更新文档失败",
        },
      },
      { status: 400 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);
  const { searchParams } = new URL(request.url);
  const filepath = searchParams.get("filepath") ?? undefined;

  try {
    const result = await deleteKnowledgeDocument({
      id: decodedId,
      filepath: filepath ?? undefined,
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error: {
          message: error instanceof Error ? error.message : "删除文档失败",
        },
      },
      { status: 400 }
    );
  }
}
