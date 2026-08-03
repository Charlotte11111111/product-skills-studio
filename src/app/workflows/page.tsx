"use client";

import Link from "next/link";
import { AppHeader } from "@/components/layout/app-header";
import { PageContainer } from "@/components/layout/page-container";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { WorkflowListItem } from "@/components/workflows/workflow-list-item";
import { useDemoStore, useHydrated } from "@/lib/demo/hooks";
import { resetDemoStore } from "@/lib/demo/store";

export default function WorkflowsPage() {
  const hydrated = useHydrated();
  const store = useDemoStore();
  const runs = [...store.workflows].sort(
    (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)
  );

  return (
    <>
      <AppHeader
        title="工作流"
        description="数据保存在浏览器本地（作品集 Demo）"
        action={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => resetDemoStore()}>
              恢复示例数据
            </Button>
            <Button asChild size="sm">
              <Link href="/workflows/new">+ 新建</Link>
            </Button>
          </div>
        }
      />
      <PageContainer>
        {!hydrated ? (
          <p className="text-sm text-muted-foreground">加载中...</p>
        ) : runs.length === 0 ? (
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
