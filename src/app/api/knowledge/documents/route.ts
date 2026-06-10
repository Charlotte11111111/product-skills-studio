import { NextResponse } from "next/server";
import { z } from "zod";
import { saveKnowledgeDocument } from "@/lib/knowledge/upload";
import { indexKnowledgeDocument } from "@/rag/indexer";

const CreateDocumentSchema = z.object({
  category: z.string().min(1),
  filename: z.string().min(1).max(200),
  content: z.string().min(20).max(200000),
  indexNow: z.boolean().optional(),
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = CreateDocumentSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: { message: parsed.error.message } },
      { status: 400 }
    );
  }

  try {
    const saved = await saveKnowledgeDocument(parsed.data);
    let indexResult = { chunksCreated: 0 };

    if (parsed.data.indexNow !== false) {
      indexResult = await indexKnowledgeDocument(saved.filepath);
    }

    return NextResponse.json(
      {
        ...saved,
        indexed: parsed.data.indexNow !== false,
        chunksCreated: indexResult.chunksCreated,
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: {
          message: error instanceof Error ? error.message : "添加文档失败",
        },
      },
      { status: 400 }
    );
  }
}
