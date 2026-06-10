import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { runWorkflowStep } from "@/lib/workflows/runner";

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
      { error: { code: "STEP_NOT_FOUND", message: "步骤不存在" } },
      { status: 404 }
    );
  }

  const runningStep = await db.workflowStep.findFirst({
    where: { workflowRunId: id, status: "running" },
  });

  if (runningStep) {
    return NextResponse.json(
      {
        error: {
          code: "STEP_ALREADY_RUNNING",
          message: "已有步骤正在运行，请等待完成后再试",
        },
      },
      { status: 409 }
    );
  }

  try {
    await runWorkflowStep(id, stepId);
    const run = await db.workflowRun.findUnique({
      where: { id },
      include: {
        steps: { orderBy: { stepOrder: "asc" } },
        deliverables: true,
      },
    });
    return NextResponse.json(run);
  } catch (error) {
    return NextResponse.json(
      {
        error: {
          message: error instanceof Error ? error.message : "运行失败",
        },
      },
      { status: 500 }
    );
  }
}
