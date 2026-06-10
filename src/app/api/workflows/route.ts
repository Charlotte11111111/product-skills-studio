import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { createWorkflowRun } from "@/lib/workflows/runner";
import { getSkillBySlug } from "@/lib/skills/registry";

const CreateWorkflowSchema = z
  .object({
    mode: z.enum(["single", "full", "custom"]),
    skillSlug: z.string().optional(),
    skillSlugs: z.array(z.string()).optional(),
    title: z.string().min(1).max(200),
    input: z.string().min(10).max(10000),
  })
  .refine((data) => data.mode !== "single" || data.skillSlug, {
    message: "单 Skill 模式需要指定 skillSlug",
  })
  .refine(
    (data) =>
      data.mode !== "custom" || (data.skillSlugs && data.skillSlugs.length > 0),
    { message: "自定义模式至少选择一个 Skill" }
  );

export async function GET() {
  const runs = await db.workflowRun.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      steps: { orderBy: { stepOrder: "asc" } },
      deliverables: true,
    },
  });

  return NextResponse.json({ workflows: runs });
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = CreateWorkflowSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "INVALID_INPUT", message: parsed.error.message } },
      { status: 400 }
    );
  }

  const slugsToValidate =
    parsed.data.mode === "single"
      ? [parsed.data.skillSlug!]
      : parsed.data.mode === "custom"
        ? parsed.data.skillSlugs!
        : [];

  for (const slug of slugsToValidate) {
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

  const run = await createWorkflowRun(parsed.data);

  return NextResponse.json(run, { status: 201 });
}
