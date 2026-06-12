import fs from "fs/promises";
import path from "path";
import { db } from "@/lib/db";
import { CATEGORY_DIRS, KB_ROOT } from "@/lib/knowledge/upload";
import { embedTexts } from "./embedder";

function chunkMarkdown(content: string, maxChunkSize = 1500): string[] {
  const sections = content.split(/(?=^#{1,3} )/m);
  const chunks: string[] = [];
  let current = "";

  for (const section of sections) {
    if ((current + section).length > maxChunkSize && current) {
      chunks.push(current.trim());
      current = section;
    } else {
      current += section;
    }
  }

  if (current.trim()) {
    chunks.push(current.trim());
  }

  return chunks.filter((c) => c.length > 50);
}

async function getMarkdownFiles(): Promise<
  Array<{ filepath: string; category: string; filename: string; content: string }>
> {
  const files: Array<{
    filepath: string;
    category: string;
    filename: string;
    content: string;
  }> = [];

  for (const [category, dir] of Object.entries(CATEGORY_DIRS)) {
    const dirPath = path.join(KB_ROOT, dir);

    try {
      const entries = await fs.readdir(dirPath);

      for (const entry of entries) {
        if (entry.endsWith(".md")) {
          const filepath = path.join(dirPath, entry);
          const content = await fs.readFile(filepath, "utf-8");
          files.push({
            filepath,
            category,
            filename: entry,
            content,
          });
        }
      }
    } catch {
      // Directory may not exist yet
    }
  }

  return files;
}

async function indexFileRecord(file: {
  filepath: string;
  category: string;
  filename: string;
  content: string;
}) {
  const chunks = chunkMarkdown(file.content);
  const normalizedPath = path.resolve(
    path.isAbsolute(file.filepath)
      ? file.filepath
      : path.join(KB_ROOT, file.filepath)
  );

  const existing = await db.knowledgeDocument.findFirst({
    where: {
      OR: [
        { filepath: normalizedPath },
        { filepath: file.filepath },
        { filename: file.filename, category: file.category },
      ],
    },
  });

  const doc = existing
    ? await db.knowledgeDocument.update({
        where: { id: existing.id },
        data: {
          filename: file.filename,
          category: file.category,
          filepath: normalizedPath,
          chunkCount: chunks.length,
          indexedAt: new Date(),
        },
      })
    : await db.knowledgeDocument.create({
        data: {
          filename: file.filename,
          category: file.category,
          filepath: normalizedPath,
          chunkCount: chunks.length,
          indexedAt: new Date(),
        },
      });

  await db.knowledgeChunk.deleteMany({ where: { documentId: doc.id } });

  if (chunks.length === 0) {
    return { documentId: doc.id, chunksCreated: 0 };
  }

  const embeddings = await embedTexts(chunks);

  for (let i = 0; i < chunks.length; i++) {
    await db.knowledgeChunk.create({
      data: {
        documentId: doc.id,
        chromaId: `${doc.id}-chunk-${i}`,
        chunkIndex: i,
        preview: chunks[i].slice(0, 200),
        content: chunks[i],
        embedding: JSON.stringify(embeddings[i]),
      },
    });
  }

  return { documentId: doc.id, chunksCreated: chunks.length };
}

export async function indexKnowledgeDocument(
  filepath: string,
  explicitCategory?: string
) {
  const absolutePath = path.resolve(
    path.isAbsolute(filepath) ? filepath : path.join(KB_ROOT, filepath)
  );
  const content = await fs.readFile(absolutePath, "utf-8");
  const filename = path.basename(absolutePath);
  const categoryDir = path.basename(path.dirname(absolutePath));

  const category =
    explicitCategory ??
    Object.entries(CATEGORY_DIRS).find(([, dir]) => dir === categoryDir)?.[0] ??
    categoryDir;

  return indexFileRecord({
    filepath: absolutePath,
    category,
    filename,
    content,
  });
}

export async function indexKnowledgeBase() {
  const startTime = Date.now();
  const files = await getMarkdownFiles();
  let totalChunks = 0;

  for (const file of files) {
    const result = await indexFileRecord(file);
    totalChunks += result.chunksCreated;
  }

  return {
    documentsProcessed: files.length,
    chunksCreated: totalChunks,
    durationMs: Date.now() - startTime,
  };
}
