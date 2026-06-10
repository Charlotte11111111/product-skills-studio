import { NextResponse } from "next/server";
import { SKILL_REGISTRY } from "@/lib/skills/registry";
import { AGENT_CONFIGS } from "@/types/agent";

export async function GET() {
  const skills = SKILL_REGISTRY.map((skill) => ({
    ...skill,
    agentDisplayName: AGENT_CONFIGS[skill.agent].displayName,
  }));

  return NextResponse.json({ skills });
}
