import fs from "fs/promises";
import path from "path";
import { db } from "@/lib/db";
import {
  CATEGORY_DIRS,
  KB_ROOT,
  getCategoryDir,
  sanitizeKnowledgeFilename,
} from "@/lib/knowledge/upload";

export { CATEGORY_DIRS, KB_ROOT };

export const CATEGORY_LABELS: Record<string, string> = {
  prd_templates: "PRD 模板",
  requirement_review_checklists: "评审清单",
  analytics_standards: "数据分析",
  ab_test_best_practices: "A/B 实验",
  case_studies: "案例研究",
};

export interface ResolvedKnowledgeDocument {
  dbId: string | null;
  filename: string;
  category: string;
  filepath: string;
  absolutePath: string;
  indexedAt: Date | null;
  chunkCount: number;
}

function categoryFromDir(categoryDir: string) {
  return (
    Object.entries(CATEGORY_DIRS).find(([, dir]) => dir === categoryDir)?.[0] ??
    categoryDir
  );
}

export function resolveKbFile(relativePath: string) {
  const resolved = path.resolve(KB_ROOT, relativePath);
  const kbRoot = path.resolve(KB_ROOT);
  if (!resolved.startsWith(kbRoot)) {
    throw new Error("无效的文件路径");
  }
  return resolved;
}

function fallbackIdToRelativePath(id: string) {
  const [categoryKey, ...rest] = id.split("/");
  const filename = rest.join("/");
  if (!categoryKey || !filename) return null;

  const categoryDir = CATEGORY_DIRS[categoryKey];
  if (!categoryDir) return null;

  return path.join(categoryDir, filename);
}

export async function getKnowledgeDocumentById(id: string) {
  return db.knowledgeDocument.findUnique({ where: { id } });
}

export async function resolveKnowledgeDocumentRef(input: {
  id?: string;
  filepath?: string;
}): Promise<ResolvedKnowledgeDocument | null> {
  const kbRoot = path.resolve(KB_ROOT);

  if (input.id && !input.id.includes("/")) {
    const doc = await getKnowledgeDocumentById(input.id);
    if (doc) {
      const absolutePath = path.isAbsolute(doc.filepath)
        ? doc.filepath
        : path.join(KB_ROOT, doc.filepath);

      return {
        dbId: doc.id,
        filename: doc.filename,
        category: doc.category,
        filepath: path.relative(kbRoot, absolutePath),
        absolutePath,
        indexedAt: doc.indexedAt,
        chunkCount: doc.chunkCount,
      };
    }
  }

  const relativePath =
    input.filepath ??
    (input.id?.includes("/") ? fallbackIdToRelativePath(input.id) : null);

  if (!relativePath) return null;

  try {
    const absolutePath = resolveKbFile(relativePath);
    await fs.access(absolutePath);

    const filename = path.basename(absolutePath);
    const categoryDir = path.basename(path.dirname(absolutePath));
    const category = categoryFromDir(categoryDir);

    const dbDoc = await db.knowledgeDocument.findFirst({
      where: {
        OR: [{ filepath: absolutePath }, { filepath: relativePath }],
      },
    });

    return {
      dbId: dbDoc?.id ?? null,
      filename,
      category,
      filepath: path.relative(kbRoot, absolutePath),
      absolutePath,
      indexedAt: dbDoc?.indexedAt ?? null,
      chunkCount: dbDoc?.chunkCount ?? 0,
    };
  } catch {
    return null;
  }
}

export async function readKnowledgeDocumentContent(documentId: string) {
  const doc = await getKnowledgeDocumentById(documentId);
  if (!doc) return null;

  const absolutePath = path.isAbsolute(doc.filepath)
    ? doc.filepath
    : path.join(KB_ROOT, doc.filepath);

  if (!path.resolve(absolutePath).startsWith(path.resolve(KB_ROOT))) {
    throw new Error("无效的文件路径");
  }

  const content = await fs.readFile(absolutePath, "utf-8");
  return { doc, content };
}

export async function updateKnowledgeDocument(input: {
  id?: string;
  filepath?: string;
  content: string;
  filename?: string;
  category?: string;
}) {
  if (input.content.trim().length < 20) {
    throw new Error("文档内容至少 20 个字符");
  }

  const current = await resolveKnowledgeDocumentRef({
    id: input.id,
    filepath: input.filepath,
  });

  if (!current) {
    throw new Error("文档不存在");
  }

  const nextCategory = input.category ?? current.category;
  const nextFilename = input.filename
    ? sanitizeKnowledgeFilename(input.filename)
    : current.filename;

  getCategoryDir(nextCategory);

  const categoryDir = getCategoryDir(nextCategory);
  const nextAbsolutePath = path.join(KB_ROOT, categoryDir, nextFilename);
  const kbRoot = path.resolve(KB_ROOT);

  if (!path.resolve(nextAbsolutePath).startsWith(kbRoot)) {
    throw new Error("无效的文件路径");
  }

  await fs.mkdir(path.dirname(nextAbsolutePath), { recursive: true });
  await fs.writeFile(nextAbsolutePath, input.content, "utf-8");

  if (nextAbsolutePath !== current.absolutePath) {
    await fs.unlink(current.absolutePath).catch(() => undefined);
  }

  if (current.dbId) {
    const staleDocs = await db.knowledgeDocument.findMany({
      where: {
        OR: [
          { id: current.dbId },
          { filepath: current.absolutePath },
          { filepath: current.filepath },
        ],
      },
    });

    for (const staleDoc of staleDocs) {
      await db.knowledgeDocument.delete({ where: { id: staleDoc.id } });
    }
  }

  return {
    dbId: null as string | null,
    filename: nextFilename,
    category: nextCategory,
    categoryLabel: CATEGORY_LABELS[nextCategory] ?? nextCategory,
    filepath: path.relative(kbRoot, nextAbsolutePath),
    absolutePath: nextAbsolutePath,
  };
}

export async function deleteKnowledgeDocument(input: {
  id?: string;
  filepath?: string;
}) {
  const current = await resolveKnowledgeDocumentRef(input);

  if (!current) {
    throw new Error("文档不存在");
  }

  await fs.unlink(current.absolutePath).catch(() => undefined);

  const dbDocs = await db.knowledgeDocument.findMany({
    where: {
      OR: [
        ...(current.dbId ? [{ id: current.dbId }] : []),
        { filepath: current.absolutePath },
        { filepath: current.filepath },
      ],
    },
  });

  for (const doc of dbDocs) {
    await db.knowledgeDocument.delete({ where: { id: doc.id } });
  }

  return {
    filename: current.filename,
    deleted: true,
  };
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
