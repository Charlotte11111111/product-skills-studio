import type { SkillDefinition } from "@/types/skill";

export const SKILL_REGISTRY: SkillDefinition[] = [
  {
    slug: "brainstorming",
    name: "头脑风暴",
    description: "将模糊想法转化为结构化产品概念",
    agent: "business_analyst",
    inputType: "idea",
    outputType: "concept_doc",
    icon: "💡",
    skillPath: "skills/brainstorming.md",
    ragCategories: ["case_studies"],
  },
  {
    slug: "write-a-prd",
    name: "撰写 PRD",
    description: "通过引导式需求探索生成专业 PRD",
    agent: "product_manager",
    inputType: "concept",
    outputType: "prd",
    icon: "📄",
    skillPath: "skills/write-a-prd.md",
    ragCategories: ["prd_templates", "case_studies"],
  },
  {
    slug: "requirement-review",
    name: "需求评审",
    description: "模拟开发、设计、测试、业务四角色需求评审",
    agent: "qa_reviewer",
    inputType: "prd",
    outputType: "review_report",
    icon: "🔍",
    skillPath: "skills/requirement-review/SKILL.md",
    ragCategories: ["requirement_review_checklists"],
  },
  {
    slug: "writing-plans",
    name: "编写执行计划",
    description: "将 PRD 拆解为极细颗粒度执行计划",
    agent: "product_manager",
    inputType: "prd",
    outputType: "execution_plan",
    icon: "📋",
    skillPath: "skills/writing-plans/SKILL.md",
    ragCategories: ["prd_templates"],
  },
  {
    slug: "ab-test-setup",
    name: "A/B 实验设计",
    description: "设计统计严谨的 A/B 实验方案",
    agent: "data_analyst",
    inputType: "prd",
    outputType: "ab_test_plan",
    icon: "🧪",
    skillPath: "skills/ab-test-setup/SKILL.md",
    ragCategories: ["ab_test_best_practices"],
  },
  {
    slug: "analytics-tracking",
    name: "数据埋点方案",
    description: "生成事件追踪计划与 KPI 指标框架",
    agent: "data_analyst",
    inputType: "prd",
    outputType: "tracking_plan",
    icon: "📊",
    skillPath: "skills/analytics-tracking/SKILL.md",
    ragCategories: ["analytics_standards"],
  },
];

export function getSkillBySlug(slug: string): SkillDefinition | undefined {
  return SKILL_REGISTRY.find((s) => s.slug === slug);
}

export function getSkillsByAgent(agent: string): SkillDefinition[] {
  return SKILL_REGISTRY.filter((s) => s.agent === agent);
}
