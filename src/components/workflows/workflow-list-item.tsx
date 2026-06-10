"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DeleteWorkflowButton } from "@/components/workflows/delete-workflow-button";
import {
  labelWorkflowMode,
  labelWorkflowStatus,
} from "@/lib/i18n/labels";

const STATUS_EMOJI: Record<string, string> = {
  completed: "✅",
  running: "🔄",
  in_progress: "🚧",
  failed: "❌",
  pending: "⏳",
};

interface WorkflowListItemProps {
  run: {
    id: string;
    title: string;
    mode: string;
    status: string;
    steps: unknown[];
    deliverables: unknown[];
  };
}

export function WorkflowListItem({ run }: WorkflowListItemProps) {
  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <Link href={`/workflows/${run.id}`} className="min-w-0 flex-1">
          <CardTitle className="text-lg">{run.title}</CardTitle>
          <div className="mt-1 flex flex-wrap gap-2">
            <Badge variant="outline">{labelWorkflowMode(run.mode)}</Badge>
            <span className="text-sm text-muted-foreground">
              {run.steps.length} 个步骤 · {run.deliverables.length} 个交付物
            </span>
            <span className="text-sm text-muted-foreground">
              {labelWorkflowStatus(run.status)}
            </span>
          </div>
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-xl" title={labelWorkflowStatus(run.status)}>
            {STATUS_EMOJI[run.status] ?? "⏳"}
          </span>
          <DeleteWorkflowButton
            workflowId={run.id}
            title={run.title}
            iconOnly
            variant="ghost"
          />
        </div>
      </CardHeader>
    </Card>
  );
}
