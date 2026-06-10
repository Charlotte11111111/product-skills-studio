import type { WorkflowStepDefinition } from "@/types/workflow";

export const FULL_WORKFLOW_STEPS: WorkflowStepDefinition[] = [
  {
    skillSlug: "brainstorming",
    agentRole: "business_analyst",
    stepOrder: 0,
  },
  {
    skillSlug: "write-a-prd",
    agentRole: "product_manager",
    stepOrder: 1,
  },
  {
    skillSlug: "requirement-review",
    agentRole: "qa_reviewer",
    stepOrder: 2,
  },
  {
    skillSlug: "writing-plans",
    agentRole: "product_manager",
    stepOrder: 3,
  },
  {
    skillSlug: "ab-test-setup",
    agentRole: "data_analyst",
    stepOrder: 4,
  },
  {
    skillSlug: "analytics-tracking",
    agentRole: "data_analyst",
    stepOrder: 5,
  },
];

export const CONTEXT_KEY_MAP: Record<string, string> = {
  brainstorming: "conceptDoc",
  "write-a-prd": "prd",
  "requirement-review": "reviewReport",
  "writing-plans": "executionPlan",
  "ab-test-setup": "abTestPlan",
  "analytics-tracking": "trackingPlan",
};

export function buildStepsFromSlugs(
  skillSlugs: string[],
  getAgentRole: (slug: string) => string
): WorkflowStepDefinition[] {
  return skillSlugs.map((skillSlug, stepOrder) => ({
    skillSlug,
    agentRole: getAgentRole(skillSlug) as WorkflowStepDefinition["agentRole"],
    stepOrder,
  }));
}

export function getPreviousContextKeys(stepOrder: number): string[] {
  return getPreviousContextKeysForSteps(FULL_WORKFLOW_STEPS, stepOrder);
}

export function getPreviousContextKeysForSteps(
  steps: WorkflowStepDefinition[],
  stepOrder: number
): string[] {
  return steps
    .filter((step) => step.stepOrder < stepOrder)
    .map((step) => CONTEXT_KEY_MAP[step.skillSlug])
    .filter(Boolean);
}
