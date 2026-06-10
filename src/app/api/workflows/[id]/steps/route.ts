import { NextResponse } from "next/server";
import { z } from "zod";
import {
  addWorkflowSteps,
  reorderWorkflowSteps,
} from "@/lib/workflows/runner";
import { getSkillBySlug } from "@/lib/skills/registry";

const AddStepsSchema = z.object({
  skillSlugs: z.array(z.string()).min(1),
});

const ReorderStepsSchema = z.object({
  orderedStepIds: z.array(z.string()).min(1),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const parsed = AddStepsSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "INVALID_INPUT", message: parsed.error.message } },
      { status: 400 }
    );
  }

  for (const slug of parsed.data.skillSlugs) {
    if (!getSkillBySlug(slug)) {
      return NextResponse.json(
        {
          error: {
            code: "SKILL_NOT_FOUND",
            message: `Skill 不存在: ${slug}`,
          },
        },
        { status: 404 }
      );
    }
  }

  try {
    const run = await addWorkflowSteps(id, parsed.data.skillSlugs);
    return NextResponse.json(run);
  } catch (error) {
    return NextResponse.json(
      {
        error: {
          message: error instanceof Error ? error.message : "添加步骤失败",
        },
      },
      { status: 400 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const parsed = ReorderStepsSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "INVALID_INPUT", message: parsed.error.message } },
      { status: 400 }
    );
  }

  try {
    const run = await reorderWorkflowSteps(id, parsed.data.orderedStepIds);
    return NextResponse.json(run);
  } catch (error) {
    return NextResponse.json(
      {
        error: {
          message: error instanceof Error ? error.message : "排序失败",
        },
      },
      { status: 400 }
    );
  }
}
