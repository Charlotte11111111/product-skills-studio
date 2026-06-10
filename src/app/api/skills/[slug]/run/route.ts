import { NextResponse } from "next/server";
import { z } from "zod";
import { getSkillBySlug } from "@/lib/skills/registry";
import { createWorkflowRun } from "@/lib/workflows/runner";

const RunSkillSchema = z.object({
  input: z.string().min(10).max(10000),
  title: z.string().min(1).max(200).optional(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const skill = getSkillBySlug(slug);

  if (!skill) {
    return NextResponse.json(
      { error: { code: "SKILL_NOT_FOUND", message: `Skill not found: ${slug}` } },
      { status: 404 }
    );
  }

  const body = await request.json();
  const parsed = RunSkillSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "INVALID_INPUT", message: parsed.error.message } },
      { status: 400 }
    );
  }

  const run = await createWorkflowRun({
    mode: "single",
    skillSlug: slug,
    title: parsed.data.title ?? skill.name,
    input: parsed.data.input,
  });

  return NextResponse.json(
    {
      workflowRunId: run.id,
      status: "pending",
    },
    { status: 201 }
  );
}
