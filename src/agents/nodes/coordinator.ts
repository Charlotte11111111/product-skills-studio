import type { WorkflowGraphState } from "@/agents/graph/state";
import { FULL_WORKFLOW_STEPS } from "@/lib/workflows/definitions";
import { getSkillBySlug } from "@/lib/skills/registry";

const SINGLE_SKILL_NODE_MAP: Record<string, string> = {
  brainstorming: "business_analyst",
  "write-a-prd": "product_manager_prd",
  "requirement-review": "qa_reviewer",
  "writing-plans": "product_manager_plan",
  "ab-test-setup": "data_analyst_ab",
  "analytics-tracking": "data_analyst_tracking",
};

export async function coordinatorNode(state: WorkflowGraphState) {
  if (state.mode === "single" && state.skillSlug) {
    const skill = getSkillBySlug(state.skillSlug);
    if (!skill) {
      return { error: `Skill not found: ${state.skillSlug}`, status: "failed" as const };
    }

    return {
      currentAgent: skill.agent,
      currentSkill: state.skillSlug,
      events: [
        {
          type: "step_start",
          agent: skill.agent,
          message: `开始 ${skill.name}`,
          timestamp: Date.now(),
        },
      ],
    };
  }

  if (state.currentStep >= FULL_WORKFLOW_STEPS.length) {
    return { status: "completed" as const };
  }

  const step = FULL_WORKFLOW_STEPS[state.currentStep];

  return {
    currentAgent: step.agentRole,
    currentSkill: step.skillSlug,
    events: [
      {
        type: "step_start",
        agent: step.agentRole,
        message: `开始 ${step.skillSlug}`,
        timestamp: Date.now(),
      },
    ],
  };
}

export function routeAfterCoordinator(state: WorkflowGraphState): string {
  if (state.status === "completed") return "export";
  if (state.error) return "handle_error";

  if (state.mode === "single" && state.skillSlug) {
    return SINGLE_SKILL_NODE_MAP[state.skillSlug] ?? "handle_error";
  }

  const skillToNode: Record<string, string> = {
    brainstorming: "business_analyst",
    "write-a-prd": "product_manager_prd",
    "requirement-review": "qa_reviewer",
    "writing-plans": "product_manager_plan",
    "ab-test-setup": "data_analyst_ab",
    "analytics-tracking": "data_analyst_tracking",
  };

  return skillToNode[state.currentSkill ?? ""] ?? "handle_error";
}

export function routeAfterSpecialist(state: WorkflowGraphState): string {
  if (state.mode === "single") return "export";
  if (state.currentStep >= FULL_WORKFLOW_STEPS.length) return "export";
  return "coordinator";
}
