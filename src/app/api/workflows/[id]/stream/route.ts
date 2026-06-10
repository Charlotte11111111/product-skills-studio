import { db } from "@/lib/db";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const run = await db.workflowRun.findUnique({ where: { id } });

  if (!run) {
    return new Response("工作流不存在", { status: 404 });
  }

  return new Response(
    "请使用 POST /api/workflows/[id]/steps/[stepId]/run 逐步运行 Skill",
    { status: 400 }
  );
}
