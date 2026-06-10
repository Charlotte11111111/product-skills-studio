import { db } from "@/lib/db";
import type { WorkflowGraphState } from "@/agents/graph/state";
import {
  buildStepsFromSlugs,
  FULL_WORKFLOW_STEPS,
} from "@/lib/workflows/definitions";
import { executeSkillStep } from "@/lib/workflows/skill-executor";
import { getSkillBySlug } from "@/lib/skills/registry";
import { formatAIError } from "@/lib/ai/client";
import {
  clearStepRun,
  isAbortError,
  registerStepRun,
} from "@/lib/workflows/run-control";
import type { SSEEvent } from "@/types/workflow";

type EventCallback = (event: SSEEvent) => void;

function parseContext(context: string): Record<string, string> {
  try {
    return JSON.parse(context || "{}") as Record<string, string>;
  } catch {
    return {};
  }
}

export async function refreshWorkflowStatus(workflowRunId: string) {
  const run = await db.workflowRun.findUnique({
    where: { id: workflowRunId },
    include: { steps: { orderBy: { stepOrder: "asc" } } },
  });

  if (!run) return;

  const allCompleted = run.steps.every((step) => step.status === "completed");
  const anyFailed = run.steps.some((step) => step.status === "failed");
  const anyRunning = run.steps.some((step) => step.status === "running");
  const anyCompleted = run.steps.some((step) => step.status === "completed");

  let status = run.status;
  if (anyRunning) {
    status = "running";
  } else if (anyFailed) {
    status = "failed";
  } else if (allCompleted && run.steps.length > 0) {
    status = "completed";
  } else if (anyCompleted) {
    status = "in_progress";
  } else {
    status = "pending";
  }

  await db.workflowRun.update({
    where: { id: workflowRunId },
    data: {
      status,
      completedAt: allCompleted ? new Date() : null,
    },
  });
}

export async function createWorkflowRun(data: {
  mode: "single" | "full" | "custom";
  title: string;
  input: string;
  skillSlug?: string;
  skillSlugs?: string[];
}) {
  let steps = FULL_WORKFLOW_STEPS;

  if (data.mode === "single") {
    steps = buildStepsFromSlugs(
      [data.skillSlug!],
      (slug) => getSkillBySlug(slug)!.agent
    );
  } else if (data.mode === "custom" && data.skillSlugs?.length) {
    steps = buildStepsFromSlugs(data.skillSlugs, (slug) =>
      getSkillBySlug(slug)!.agent
    );
  }

  return db.workflowRun.create({
    data: {
      title: data.title,
      mode: data.mode,
      input: data.input,
      skillSlug: data.mode === "single" ? data.skillSlug : null,
      steps: {
        create: steps.map((step) => ({
          skillSlug: step.skillSlug,
          agentRole: step.agentRole,
          stepOrder: step.stepOrder,
        })),
      },
    },
    include: { steps: { orderBy: { stepOrder: "asc" } } },
  });
}

export async function addWorkflowSteps(
  workflowRunId: string,
  skillSlugs: string[]
) {
  const run = await db.workflowRun.findUnique({
    where: { id: workflowRunId },
    include: { steps: { orderBy: { stepOrder: "asc" } } },
  });

  if (!run) throw new Error("工作流不存在");

  const existingSlugs = new Set(run.steps.map((step) => step.skillSlug));
  const newSlugs = skillSlugs.filter((slug) => !existingSlugs.has(slug));

  if (newSlugs.length === 0) {
    return run;
  }

  const startOrder =
    run.steps.length > 0
      ? Math.max(...run.steps.map((step) => step.stepOrder)) + 1
      : 0;

  await db.workflowStep.createMany({
    data: newSlugs.map((slug, index) => {
      const skill = getSkillBySlug(slug);
      if (!skill) throw new Error(`Skill 不存在: ${slug}`);
      return {
        workflowRunId,
        skillSlug: slug,
        agentRole: skill.agent,
        stepOrder: startOrder + index,
      };
    }),
  });

  if (run.mode === "full") {
    await db.workflowRun.update({
      where: { id: workflowRunId },
      data: { mode: "custom" },
    });
  }

  return db.workflowRun.findUnique({
    where: { id: workflowRunId },
    include: { steps: { orderBy: { stepOrder: "asc" } }, deliverables: true },
  });
}

export async function reorderWorkflowSteps(
  workflowRunId: string,
  orderedStepIds: string[]
) {
  const run = await db.workflowRun.findUnique({
    where: { id: workflowRunId },
    include: { steps: true },
  });

  if (!run) throw new Error("工作流不存在");

  const stepMap = new Map(run.steps.map((step) => [step.id, step]));
  if (orderedStepIds.length !== run.steps.length) {
    throw new Error("步骤列表不完整");
  }

  for (const stepId of orderedStepIds) {
    if (!stepMap.has(stepId)) {
      throw new Error("包含无效的步骤 ID");
    }
  }

  for (const [index, stepId] of orderedStepIds.entries()) {
    await db.workflowStep.update({
      where: { id: stepId },
      data: { stepOrder: index },
    });
  }

  return db.workflowRun.findUnique({
    where: { id: workflowRunId },
    include: { steps: { orderBy: { stepOrder: "asc" } }, deliverables: true },
  });
}

export async function runWorkflowStep(
  workflowRunId: string,
  stepId: string,
  onEvent?: EventCallback
) {
  const run = await db.workflowRun.findUnique({
    where: { id: workflowRunId },
    include: { steps: { orderBy: { stepOrder: "asc" } } },
  });

  if (!run) throw new Error("工作流不存在");

  const step = run.steps.find((item) => item.id === stepId);
  if (!step) throw new Error("步骤不存在");

  if (step.status === "running") {
    throw new Error("该步骤正在运行中");
  }

  if (step.status === "completed") {
    throw new Error("该步骤已完成");
  }

  if (step.status !== "pending" && step.status !== "failed") {
    throw new Error("当前步骤状态无法运行");
  }

  const skill = getSkillBySlug(step.skillSlug);
  if (!skill) throw new Error(`Skill 不存在: ${step.skillSlug}`);

  const abortSignal = registerStepRun(stepId);

  await db.workflowStep.update({
    where: { id: stepId },
    data: { status: "running", startedAt: new Date(), errorMessage: null },
  });
  await db.workflowRun.update({
    where: { id: workflowRunId },
    data: { status: "running" },
  });

  onEvent?.({
    type: "step_start",
    stepOrder: step.stepOrder,
    agent: step.agentRole,
    skill: step.skillSlug,
    message: `开始运行 ${skill.name}`,
  });

  const startTime = Date.now();

  try {
    const state: WorkflowGraphState = {
      workflowRunId,
      mode: "single",
      skillSlug: step.skillSlug,
      userInput: run.input,
      context: parseContext(run.context),
      currentStep: step.stepOrder,
      currentAgent: step.agentRole,
      currentSkill: step.skillSlug,
      ragContext: "",
      deliverables: [],
      status: "running",
      error: null,
      events: [],
      abortSignal,
    };

    const result = await executeSkillStep(state, step.skillSlug, abortSignal);
    const deliverable = result.deliverables?.[0];

    if (!deliverable) {
      throw new Error("Skill 未返回有效输出");
    }

    const nextContext = {
      ...parseContext(run.context),
      ...(result.context ?? {}),
    };

    await db.workflowStep.update({
      where: { id: stepId },
      data: {
        status: "completed",
        output: deliverable.content,
        completedAt: new Date(),
        metadata: JSON.stringify({
          ragContextLength: result.ragContext?.length ?? 0,
        }),
      },
    });

    await db.deliverable.create({
      data: {
        workflowRunId,
        workflowStepId: stepId,
        type: deliverable.type,
        title: deliverable.title,
        content: deliverable.content,
      },
    });

    await db.workflowRun.update({
      where: { id: workflowRunId },
      data: { context: JSON.stringify(nextContext) },
    });

    await refreshWorkflowStatus(workflowRunId);

    onEvent?.({
      type: "step_complete",
      stepOrder: step.stepOrder,
      agent: step.agentRole,
      skill: step.skillSlug,
      message: `${skill.name} 已完成`,
      durationMs: Date.now() - startTime,
    });
  } catch (error) {
    if (isAbortError(error)) {
      await db.workflowStep.update({
        where: { id: stepId },
        data: {
          status: "pending",
          errorMessage: null,
        },
      });
      await refreshWorkflowStatus(workflowRunId);
      return;
    }

    await db.workflowStep.update({
      where: { id: stepId },
      data: {
        status: "failed",
        errorMessage: formatAIError(error),
      },
    });
    await db.workflowRun.update({
      where: { id: workflowRunId },
      data: { status: "failed" },
    });

    onEvent?.({
      type: "error",
      stepOrder: step.stepOrder,
      message: formatAIError(error),
    });

    throw error;
  } finally {
    clearStepRun(stepId);
  }
}

export async function deleteWorkflowStep(
  workflowRunId: string,
  stepId: string
) {
  const run = await db.workflowRun.findUnique({
    where: { id: workflowRunId },
    include: { steps: { orderBy: { stepOrder: "asc" } } },
  });

  if (!run) throw new Error("工作流不存在");

  const step = run.steps.find((item) => item.id === stepId);
  if (!step) throw new Error("步骤不存在");

  if (step.status === "running") {
    throw new Error("运行中的步骤无法删除");
  }

  await db.deliverable.deleteMany({ where: { workflowStepId: stepId } });
  await db.workflowStep.delete({ where: { id: stepId } });

  const remaining = run.steps
    .filter((item) => item.id !== stepId)
    .sort((a, b) => a.stepOrder - b.stepOrder);

  for (const [index, item] of remaining.entries()) {
    await db.workflowStep.update({
      where: { id: item.id },
      data: { stepOrder: index },
    });
  }

  await refreshWorkflowStatus(workflowRunId);

  return db.workflowRun.findUnique({
    where: { id: workflowRunId },
    include: { steps: { orderBy: { stepOrder: "asc" } }, deliverables: true },
  });
}
