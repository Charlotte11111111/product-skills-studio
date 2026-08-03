import { getSkillBySlug } from "@/lib/skills/registry";
import { OUTPUT_TYPE_LABELS } from "@/lib/i18n/labels";
import { DEMO_DELIVERABLE_CONTENT } from "./deliverable-content.generated";

const SKILL_DEMO_CONTENT: Record<string, string> = {
  brainstorming: DEMO_DELIVERABLE_CONTENT.concept,
  "write-a-prd": DEMO_DELIVERABLE_CONTENT.prd,
  "requirement-review": DEMO_DELIVERABLE_CONTENT.review,
  "writing-plans": DEMO_DELIVERABLE_CONTENT.plan,
  "ab-test-setup": DEMO_DELIVERABLE_CONTENT.ab,
  "analytics-tracking": DEMO_DELIVERABLE_CONTENT.tracking,
};

/** Demo-only output — no LLM / backend required. */
export function buildMockSkillOutput(options: {
  skillSlug: string;
  workflowTitle: string;
  workflowInput: string;
}) {
  const skill = getSkillBySlug(options.skillSlug);
  const outputType = skill?.outputType ?? "concept_doc";
  const title = OUTPUT_TYPE_LABELS[outputType] ?? skill?.name ?? options.skillSlug;
  const idea = options.workflowInput.trim().slice(0, 280);

  const base =
    SKILL_DEMO_CONTENT[options.skillSlug] ??
    `# ${title}\n\n针对「${options.workflowTitle}」的 Demo 产出。\n`;

  const content = `${base.trim()}

---

## 本次运行上下文（Demo）

- **项目**：${options.workflowTitle}
- **输入摘要**：${idea || "（未提供）"}
- **说明**：本结果为作品集前端 Demo 模板，已写入浏览器本地存储，未调用后端模型。
`;

  return {
    content,
    deliverableType: outputType,
    deliverableTitle: title,
  };
}

export function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
