import { NextResponse } from "next/server";
import { deleteWorkflowStep } from "@/lib/workflows/runner";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string; stepId: string }> }
) {
  const { id, stepId } = await params;

  try {
    const run = await deleteWorkflowStep(id, stepId);
    return NextResponse.json(run);
  } catch (error) {
    return NextResponse.json(
      {
        error: {
          message: error instanceof Error ? error.message : "删除失败",
        },
      },
      { status: 400 }
    );
  }
}
