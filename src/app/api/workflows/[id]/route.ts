import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { safeJsonParse } from "@/lib/utils";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const run = await db.workflowRun.findUnique({
    where: { id },
    include: {
      steps: { orderBy: { stepOrder: "asc" } },
      deliverables: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!run) {
    return NextResponse.json(
      { error: { code: "WORKFLOW_NOT_FOUND", message: "工作流不存在" } },
      { status: 404 }
    );
  }

  return NextResponse.json({
    ...run,
    context: safeJsonParse(run.context, {}),
  });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const run = await db.workflowRun.findUnique({ where: { id } });

  if (!run) {
    return NextResponse.json(
      { error: { code: "WORKFLOW_NOT_FOUND", message: "工作流不存在" } },
      { status: 404 }
    );
  }

  await db.workflowRun.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}
