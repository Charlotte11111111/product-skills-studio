import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(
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

  return NextResponse.json(
    {
      error: {
        code: "USE_STEP_RUN",
        message: "请在工作流详情页逐个点击「开始运行」执行每个 Skill",
      },
    },
    { status: 400 }
  );
}
