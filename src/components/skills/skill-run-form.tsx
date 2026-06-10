"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { SkillDefinition } from "@/types/skill";
import { AGENT_CONFIGS } from "@/types/agent";
import { INPUT_TYPE_LABELS, OUTPUT_TYPE_LABELS } from "@/lib/i18n/labels";

interface SkillRunFormProps {
  skill: SkillDefinition;
}

export function SkillRunForm({ skill }: SkillRunFormProps) {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const agent = AGENT_CONFIGS[skill.agent];

  async function handleRun() {
    if (input.length < 10) {
      setError("请输入至少 10 个字符");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/skills/${skill.slug}/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input, title: skill.name }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error?.message ?? "创建工作流失败");
      }

      router.push(`/workflows/${data.workflowRunId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "未知错误");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="mb-6 flex items-center gap-2">
        <span className="text-2xl">{skill.icon}</span>
        <Badge variant="secondary">{agent.displayName}</Badge>
        <Badge variant="outline">
          {INPUT_TYPE_LABELS[skill.inputType] ?? skill.inputType} →{" "}
          {OUTPUT_TYPE_LABELS[skill.outputType] ?? skill.outputType}
        </Badge>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>输入内容</CardTitle>
          <CardDescription>
            输入你的{skill.inputType === "idea" ? "产品想法" : "需求内容"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder={
              skill.inputType === "idea"
                ? "描述你的产品想法，例如：我想做一个帮助 SaaS 公司优化 onboarding 流程的工具..."
                : "粘贴或描述你的 PRD / 需求内容..."
            }
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={8}
          />
          {error && <p className="text-sm text-red-500">{error}</p>}
          <Button onClick={handleRun} disabled={loading}>
            {loading ? "创建中..." : "▶ 创建工作流"}
          </Button>
          <p className="text-xs text-muted-foreground">
            将创建一个单 Skill 工作流，进入详情页后点击「开始运行」执行。
          </p>
        </CardContent>
      </Card>
    </>
  );
}

export function SkillNotFound() {
  return (
    <div>
      <p>未找到该 Skill。</p>
      <Link href="/skills">返回 Skill 库</Link>
    </div>
  );
}
