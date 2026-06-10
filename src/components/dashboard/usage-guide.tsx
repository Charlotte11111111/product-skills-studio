"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, ChevronUp, Lightbulb } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    title: "自由搭配 Skill 并创建工作流",
    description:
      "在新建工作流页面勾选需要的 Skill，拖拽调整顺序。可使用全流程预设，也可以只选其中几步。",
    links: [
      { href: "/workflows/new", label: "新建工作流" },
      { href: "/skills", label: "浏览 Skill 库" },
    ],
  },
  {
    title: "逐步手动运行每个 Skill",
    description:
      "创建后不会自动运行。进入工作流详情页，按顺序点击每个 Skill 的「开始运行」，上一步的输出会作为下一步的上下文。",
    links: [{ href: "/workflows", label: "查看工作流列表" }],
  },
  {
    title: "随时追加 Skill（可选）",
    description:
      "运行过程中如需补充步骤，可在工作流详情页点击「添加 Skill」，将新的 Skill 追加到流程末尾。",
    links: [{ href: "/knowledge", label: "管理知识库" }],
  },
  {
    title: "查看与导出交付物",
    description:
      "每个 Skill 运行完成后会生成交付物，可在交付物页面查看 PRD、评审报告、实验方案等产出。",
    links: [{ href: "/deliverables", label: "查看交付物" }],
  },
];

export function UsageGuide() {
  const [expanded, setExpanded] = useState(true);

  return (
    <Card className="mb-8 border-primary/20 bg-primary/[0.03]">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Lightbulb className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-lg">使用说明</CardTitle>
              <CardDescription className="mt-1 max-w-2xl">
                自由组合 Skill，逐步手动运行，按需追加步骤，产出专业产品交付物。
              </CardDescription>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="shrink-0 text-muted-foreground"
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
          >
            {expanded ? (
              <>
                收起
                <ChevronUp className="ml-1 h-4 w-4" />
              </>
            ) : (
              <>
                展开
                <ChevronDown className="ml-1 h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </CardHeader>

      <CardContent className={cn(!expanded && "hidden")}>
        <ol className="grid gap-4 md:grid-cols-2">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="rounded-lg border bg-background/80 p-4 shadow-sm"
            >
              <div className="mb-2 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                  {index + 1}
                </span>
                <h3 className="font-medium">{step.title}</h3>
              </div>
              <p className="mb-3 text-sm leading-relaxed text-muted-foreground">
                {step.description}
              </p>
              <div className="flex flex-wrap gap-2">
                {step.links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    {link.label} →
                  </Link>
                ))}
              </div>
            </li>
          ))}
        </ol>

        <p className="mt-4 text-xs text-muted-foreground">
          提示：首次使用请确保已在{" "}
          <code className="rounded bg-muted px-1 py-0.5">.env.local</code>{" "}
          中配置 AI API Key，并在知识库页面完成索引。
        </p>
      </CardContent>
    </Card>
  );
}
