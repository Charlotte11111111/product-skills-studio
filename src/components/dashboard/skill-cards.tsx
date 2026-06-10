import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SKILL_REGISTRY } from "@/lib/skills/registry";
import { INPUT_TYPE_LABELS, OUTPUT_TYPE_LABELS } from "@/lib/i18n/labels";
import { AGENT_CONFIGS } from "@/types/agent";

export function SkillCards() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {SKILL_REGISTRY.map((skill) => {
        const agent = AGENT_CONFIGS[skill.agent];
        return (
          <Link key={skill.slug} href={`/skills/${skill.slug}`}>
            <Card className="h-full transition-shadow hover:shadow-md">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <span className="text-2xl">{skill.icon}</span>
                  <Badge variant="secondary" className="text-xs">
                    {agent.displayName}
                  </Badge>
                </div>
                <CardTitle className="text-lg">{skill.name}</CardTitle>
                <CardDescription>{skill.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-xs text-muted-foreground">
                  输入：{INPUT_TYPE_LABELS[skill.inputType] ?? skill.inputType} →
                  输出：{OUTPUT_TYPE_LABELS[skill.outputType] ?? skill.outputType}
                </div>
              </CardContent>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
