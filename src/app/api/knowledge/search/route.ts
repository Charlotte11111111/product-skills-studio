import { NextResponse } from "next/server";
import { z } from "zod";
import { retrieveKnowledge } from "@/rag/retriever";

const SearchSchema = z.object({
  query: z.string().min(1).max(500),
  categories: z.array(z.string()).optional(),
  topK: z.number().int().min(1).max(20).default(5),
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = SearchSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "INVALID_INPUT", message: parsed.error.message } },
      { status: 400 }
    );
  }

  const results = await retrieveKnowledge(parsed.data);

  return NextResponse.json({ results });
}
