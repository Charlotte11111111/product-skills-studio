import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { createLLM } from "@/lib/ai/client";
import { loadSkillWithReferences } from "@/lib/skills/loader";
import { getSkillBySlug } from "@/lib/skills/registry";
import {
  buildBusinessAnalystPrompt,
  buildDataAnalystPrompt,
  buildProductManagerPrompt,
  buildQAReviewerPrompt,
} from "@/agents/prompts";
import { formatRagContext, retrieveKnowledge } from "@/rag/retriever";
import type { WorkflowGraphState } from "@/agents/graph/state";
import { CONTEXT_KEY_MAP } from "@/lib/workflows/definitions";

function buildUserMessage(state: WorkflowGraphState): string {
  const parts: string[] = [`## 用户原始输入\n${state.userInput}`];

  for (const [key, value] of Object.entries(state.context)) {
    if (value) {
      parts.push(`## 前序输出: ${key}\n${value}`);
    }
  }

  return parts.join("\n\n");
}

function extractTitle(content: string, fallback: string): string {
  const match = content.match(/^#\s+(.+)$/m);
  return match?.[1]?.trim() ?? fallback;
}

async function runAgentStep(
  state: WorkflowGraphState,
  skillSlug: string,
  promptBuilder: (
    skill: string,
    rag: string,
    ...extra: string[]
  ) => string,
  outputKey: string,
  outputType: string,
  extraArgs: string[] = []
) {
  const skill = getSkillBySlug(skillSlug);
  if (!skill) throw new Error(`Skill not found: ${skillSlug}`);

  const skillContent = await loadSkillWithReferences(skillSlug);
  const ragResults = await retrieveKnowledge({
    query: `${skill.name}: ${state.userInput}`,
    categories: skill.ragCategories,
    topK: 5,
  });
  const ragContext = formatRagContext(ragResults);

  const systemPrompt = promptBuilder(skillContent, ragContext, ...extraArgs);
  const llm = createLLM();

  const response = await llm.invoke(
    [new SystemMessage(systemPrompt), new HumanMessage(buildUserMessage(state))],
    state.abortSignal ? { signal: state.abortSignal } : undefined
  );

  const content =
    typeof response.content === "string"
      ? response.content
      : JSON.stringify(response.content);

  const deliverable = {
    type: outputType,
    title: extractTitle(content, skill.name),
    content,
  };

  return {
    context: { [outputKey]: content },
    deliverables: [deliverable],
    ragContext,
    currentStep: state.currentStep + 1,
    events: [
      {
        type: "step_complete",
        agent: skill.agent,
        message: `${skillSlug} 完成`,
        timestamp: Date.now(),
      },
    ],
  };
}

export async function businessAnalystNode(state: WorkflowGraphState) {
  return runAgentStep(
    state,
    "brainstorming",
    buildBusinessAnalystPrompt,
    CONTEXT_KEY_MAP.brainstorming,
    "concept_doc"
  );
}

export async function productManagerPrdNode(state: WorkflowGraphState) {
  return runAgentStep(
    state,
    "write-a-prd",
    (skill, rag) => buildProductManagerPrompt(skill, rag, "prd"),
    CONTEXT_KEY_MAP["write-a-prd"],
    "prd"
  );
}

export async function productManagerPlanNode(state: WorkflowGraphState) {
  return runAgentStep(
    state,
    "writing-plans",
    (skill, rag) => buildProductManagerPrompt(skill, rag, "plan"),
    CONTEXT_KEY_MAP["writing-plans"],
    "execution_plan"
  );
}

export async function qaReviewerNode(state: WorkflowGraphState) {
  return runAgentStep(
    state,
    "requirement-review",
    buildQAReviewerPrompt,
    CONTEXT_KEY_MAP["requirement-review"],
    "review_report"
  );
}

export async function dataAnalystAbNode(state: WorkflowGraphState) {
  return runAgentStep(
    state,
    "ab-test-setup",
    (skill, rag) => buildDataAnalystPrompt(skill, rag, "ab_test"),
    CONTEXT_KEY_MAP["ab-test-setup"],
    "ab_test_plan"
  );
}

export async function dataAnalystTrackingNode(state: WorkflowGraphState) {
  return runAgentStep(
    state,
    "analytics-tracking",
    (skill, rag) => buildDataAnalystPrompt(skill, rag, "tracking"),
    CONTEXT_KEY_MAP["analytics-tracking"],
    "tracking_plan"
  );
}

export async function exportDeliverablesNode(state: WorkflowGraphState) {
  return {
    status: "completed" as const,
    events: [
      {
        type: "workflow_complete",
        agent: "coordinator",
        message: `Workflow 完成，共 ${state.deliverables.length} 个交付物`,
        timestamp: Date.now(),
      },
    ],
  };
}

export async function handleErrorNode(state: WorkflowGraphState) {
  return {
    status: "failed" as const,
    events: [
      {
        type: "error",
        agent: "coordinator",
        message: state.error ?? "Unknown error",
        timestamp: Date.now(),
      },
    ],
  };
}
