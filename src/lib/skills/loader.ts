import fs from "fs/promises";
import path from "path";
import { getSkillBySlug } from "./registry";

const PROJECT_ROOT = process.cwd();

export async function loadSkillContent(slug: string): Promise<string> {
  const skill = getSkillBySlug(slug);
  if (!skill) {
    throw new Error(`Skill not found: ${slug}`);
  }

  const fullPath = path.join(PROJECT_ROOT, skill.skillPath);
  return fs.readFile(fullPath, "utf-8");
}

export async function loadSkillWithReferences(slug: string): Promise<string> {
  const main = await loadSkillContent(slug);
  const refs = await loadSkillReferences(slug);
  const refEntries = Object.entries(refs);

  if (refEntries.length === 0) {
    return main;
  }

  const refSection = refEntries
    .map(([filename, content]) => `### ${filename}\n${content}`)
    .join("\n\n");

  return `${main}\n\n## Skill 参考文档\n${refSection}`;
}

export async function loadSkillReferences(
  slug: string
): Promise<Record<string, string>> {
  const referencesDir = path.join(PROJECT_ROOT, "skills", slug, "references");

  try {
    const files = await fs.readdir(referencesDir);
    const refs: Record<string, string> = {};

    for (const file of files) {
      if (file.endsWith(".md")) {
        const content = await fs.readFile(
          path.join(referencesDir, file),
          "utf-8"
        );
        refs[file] = content;
      }
    }

    return refs;
  } catch {
    return {};
  }
}
