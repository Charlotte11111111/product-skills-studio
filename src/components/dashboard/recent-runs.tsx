import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  labelWorkflowMode,
  labelWorkflowStatus,
} from "@/lib/i18n/labels";

interface RecentRun {
  id: string;
  title: string;
  status: string;
  mode: string;
  createdAt: Date;
}

interface RecentRunsProps {
  runs: RecentRun[];
}

const STATUS_EMOJI: Record<string, string> = {
  completed: "✅",
  running: "🔄",
  in_progress: "🚧",
  failed: "❌",
  pending: "⏳",
};

export function RecentRuns({ runs }: RecentRunsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">最近运行</CardTitle>
      </CardHeader>
      <CardContent>
        {runs.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            暂无运行记录。{" "}
            <Link href="/workflows/new" className="text-primary underline">
              创建第一个工作流
            </Link>
          </p>
        ) : (
          <ul className="space-y-3">
            {runs.map((run) => (
              <li key={run.id}>
                <Link
                  href={`/workflows/${run.id}`}
                  className="flex items-center justify-between rounded-md p-2 hover:bg-accent"
                >
                  <span className="text-sm font-medium">{run.title}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {labelWorkflowMode(run.mode)}
                    </Badge>
                    <span title={labelWorkflowStatus(run.status)}>
                      {STATUS_EMOJI[run.status] ?? "⏳"}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
