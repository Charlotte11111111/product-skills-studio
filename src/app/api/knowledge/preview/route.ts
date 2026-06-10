import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import {
  CATEGORY_LABELS,
  readKnowledgeDocumentContent,
} from "@/lib/knowledge/documents";

const KB_ROOT = path.join(process.cwd(), "knowledge-base");

function resolveKbFile(relativePath: string) {
  const resolved = path.resolve(KB_ROOT, relativePath);
  const kbRoot = path.resolve(KB_ROOT);
  if (!resolved.startsWith(kbRoot)) {
    throw new Error("无效的文件路径");
  }
  return resolved;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const filepath = searchParams.get("filepath");

  if (id) {
    const result = await readKnowledgeDocumentContent(id);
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

  if (filepath) {
    try {
      const absolutePath = resolveKbFile(filepath);
      const content = await fs.readFile(absolutePath, "utf-8");
      const filename = path.basename(absolutePath);
      const categoryDir = path.basename(path.dirname(absolutePath));

      const category =
        Object.entries({
          "prd-templates": "prd_templates",
          "requirement-review-checklists": "requirement_review_checklists",
          "analytics-standards": "analytics_standards",
          "ab-test-best-practices": "ab_test_best_practices",
          "case-studies": "case_studies",
        }).find(([dir]) => dir === categoryDir)?.[1] ?? categoryDir;

      return NextResponse.json({
        id: null,
        filename,
        category,
        categoryLabel: CATEGORY_LABELS[category] ?? category,
        content,
        indexedAt: null,
        chunkCount: 0,
        filepath,
      });
    } catch {
      return NextResponse.json(
        { error: { message: "文档不存在或无法读取" } },
        { status: 404 }
      );
    }
  }

  return NextResponse.json(
    { error: { message: "请提供 id 或 filepath 参数" } },
    { status: 400 }
  );
}
