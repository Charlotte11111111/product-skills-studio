import type { WorkflowGraphState } from "@/agents/graph/state";
import {
  businessAnalystNode,
  dataAnalystAbNode,
  dataAnalystTrackingNode,
  productManagerPlanNode,
  productManagerPrdNode,
  qaReviewerNode,
} from "@/agents/nodes/specialists";

type SkillExecutor = (
  state: WorkflowGraphState
) => Promise<Partial<WorkflowGraphState>>;

export const SKILL_EXECUTORS: Record<string, SkillExecutor> = {
  brainstorming: businessAnalystNode,
  "write-a-prd": productManagerPrdNode,
  "requirement-review": qaReviewerNode,
  "writing-plans": productManagerPlanNode,
  "ab-test-setup": dataAnalystAbNode,
  "analytics-tracking": dataAnalystTrackingNode,
};

export async function executeSkillStep(
  state: WorkflowGraphState,
  skillSlug: string,
  abortSignal?: AbortSignal
) {
  const executor = SKILL_EXECUTORS[skillSlug];
  if (!executor) {
    throw new Error(`未找到 Skill 执行器: ${skillSlug}`);
  }
  return executor({
    ...state,
    abortSignal: abortSignal ?? null,
  });
}
