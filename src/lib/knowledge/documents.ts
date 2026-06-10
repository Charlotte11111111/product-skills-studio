import fs from "fs/promises";
import path from "path";
import { db } from "@/lib/db";
import { CATEGORY_DIRS, KB_ROOT } from "@/lib/knowledge/upload";

export { CATEGORY_DIRS, KB_ROOT };

export const CATEGORY_LABELS: Record<string, string> = {
  prd_templates: "PRD 模板",
  requirement_review_checklists: "评审清单",
  analytics_standards: "数据分析",
  ab_test_best_practices: "A/B 实验",
  case_studies: "案例研究",
};

export async function getKnowledgeDocumentById(id: string) {
  return db.knowledgeDocument.findUnique({ where: { id } });
}

export async function readKnowledgeDocumentContent(documentId: string) {
  const doc = await getKnowledgeDocumentById(documentId);
  if (!doc) return null;

  const absolutePath = path.isAbsolute(doc.filepath)
    ? doc.filepath
    : path.join(KB_ROOT, doc.filepath);
  const kbRoot = path.resolve(KB_ROOT);

  if (!path.resolve(absolutePath).startsWith(kbRoot)) {
    throw new Error("无效的文件路径");
  }

  const content = await fs.readFile(absolutePath, "utf-8");
  return { doc, content };
}

export async function listKnowledgeDocumentsFromDisk() {
  const docs = await db.knowledgeDocument.findMany({
    orderBy: [{ category: "asc" }, { filename: "asc" }],
  });

  if (docs.length > 0) {
    return docs.map((doc) => ({
      ...doc,
      filepath: doc.filepath.replace(/^.*knowledge-base[\\/]/, ""),
    }));
  }

  const fallback: Array<{
    id: string;
    filename: string;
    category: string;
    filepath: string;
    chunkCount: number;
    indexedAt: Date | null;
  }> = [];

  for (const [category, dir] of Object.entries(CATEGORY_DIRS)) {
    const dirPath = path.join(KB_ROOT, dir);
    try {
      const entries = await fs.readdir(dirPath);
      for (const entry of entries) {
        if (!entry.endsWith(".md")) continue;
        fallback.push({
          id: `${category}/${entry}`,
          filename: entry,
          category,
          filepath: path.join(dir, entry),
          chunkCount: 0,
          indexedAt: null,
        });
      }
    } catch {
      // directory missing
    }
  }

  return fallback;
}

export async function getKnowledgeBaseStats() {
  const documents = await listKnowledgeDocumentsFromDisk();

  return {
    documentCount: documents.length,
    chunkCount: documents.reduce((sum, doc) => sum + doc.chunkCount, 0),
    indexed: documents.some((doc) => doc.indexedAt != null),
  };
}
