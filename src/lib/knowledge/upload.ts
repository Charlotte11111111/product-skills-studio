import fs from "fs/promises";
import path from "path";
import { CATEGORY_LABELS } from "@/lib/knowledge/documents";

export const CATEGORY_DIRS: Record<string, string> = {
  prd_templates: "prd-templates",
  requirement_review_checklists: "requirement-review-checklists",
  analytics_standards: "analytics-standards",
  ab_test_best_practices: "ab-test-best-practices",
  case_studies: "case-studies",
};

const KB_ROOT = path.join(process.cwd(), "knowledge-base");

export function sanitizeKnowledgeFilename(filename: string) {
  const cleaned = filename.trim().replace(/[\\/:*?"<>|]/g, "-");
  if (!cleaned) throw new Error("文件名不能为空");
  return cleaned.endsWith(".md") ? cleaned : `${cleaned}.md`;
}

export function getCategoryDir(category: string) {
  const dir = CATEGORY_DIRS[category];
  if (!dir) throw new Error("无效的分类");
  return dir;
}

export async function saveKnowledgeDocument(input: {
  category: string;
  filename: string;
  content: string;
}) {
  if (input.content.trim().length < 20) {
    throw new Error("文档内容至少 20 个字符");
  }

  const filename = sanitizeKnowledgeFilename(input.filename);
  const categoryDir = getCategoryDir(input.category);
  const dirPath = path.join(KB_ROOT, categoryDir);
  const filepath = path.join(dirPath, filename);

  await fs.mkdir(dirPath, { recursive: true });
  await fs.writeFile(filepath, input.content, "utf-8");

  return {
    filepath,
    filename,
    category: input.category,
    categoryLabel: CATEGORY_LABELS[input.category] ?? input.category,
  };
}

export { KB_ROOT };
