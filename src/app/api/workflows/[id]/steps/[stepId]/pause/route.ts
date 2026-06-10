import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { pauseStepRun } from "@/lib/workflows/run-control";
import { refreshWorkflowStatus } from "@/lib/workflows/runner";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string; stepId: string }> }
) {
  const { id, stepId } = await params;

  const step = await db.workflowStep.findFirst({
    where: { id: stepId, workflowRunId: id },
  });

  if (!step) {
    return NextResponse.json(
      { error: { message: "步骤不存在" } },
      { status: 404 }
    );
  }

  if (step.status !== "running") {
    return NextResponse.json(
      { error: { message: "当前步骤未在运行中" } },
      { status: 400 }
    );
  }

  const paused = pauseStepRun(stepId);

  await db.workflowStep.update({
    where: { id: stepId },
    data: {
      status: "pending",
      errorMessage: null,
    },
  });

  await refreshWorkflowStatus(id);

  const run = await db.workflowRun.findUnique({
    where: { id },
    include: {
      steps: { orderBy: { stepOrder: "asc" } },
      deliverables: true,
    },
  });

  return NextResponse.json({
    paused,
    run,
    message: paused ? "已发送暂停信号" : "步骤已重置为待运行",
  });
}
