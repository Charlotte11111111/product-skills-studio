"use client";

import Link from "next/link";
import { AppHeader } from "@/components/layout/app-header";
import { PageContainer } from "@/components/layout/page-container";
import { DeliverableCards } from "@/components/deliverables/deliverable-cards";
import { Card, CardContent } from "@/components/ui/card";
import { useDemoStore, useHydrated } from "@/lib/demo/hooks";

export default function DeliverablesPage() {
  const hydrated = useHydrated();
  const store = useDemoStore();
  const deliverables = store.workflows
    .flatMap((wf) =>
      wf.deliverables.map((item) => ({
        ...item,
        workflowTitle: item.workflowTitle ?? wf.title,
      }))
    )
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));

  return (
    <>
      <AppHeader
        title="交付物"
        description="本地保存的产品交付物 — PRD、评审报告、执行计划等"
      />
      <PageContainer>
        {!hydrated ? (
          <p className="text-sm text-muted-foreground">加载中...</p>
        ) : deliverables.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              暂无交付物。{" "}
              <Link href="/workflows/new" className="text-primary underline">
                创建一个工作流
              </Link>
            </CardContent>
          </Card>
        ) : (
          <DeliverableCards deliverables={deliverables} />
        )}
      </PageContainer>
    </>
  );
}
