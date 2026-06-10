import { AppHeader } from "@/components/layout/app-header";
import { PageContainer } from "@/components/layout/page-container";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { db } from "@/lib/db";
import { WorkflowListItem } from "@/components/workflows/workflow-list-item";

export default async function WorkflowsPage() {
  const runs = await db.workflowRun.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      steps: true,
      deliverables: true,
    },
  });

  return (
    <>
      <AppHeader
        title="工作流"
        description="查看和管理所有工作流运行记录"
      />
      <PageContainer>
        {runs.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              暂无工作流。{" "}
              <Link href="/workflows/new" className="text-primary underline">
                创建第一个
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {runs.map((run) => (
              <WorkflowListItem key={run.id} run={run} />
            ))}
          </div>
        )}
      </PageContainer>
    </>
  );
}
