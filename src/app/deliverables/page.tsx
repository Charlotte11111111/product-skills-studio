import Link from "next/link";
import { AppHeader } from "@/components/layout/app-header";
import { PageContainer } from "@/components/layout/page-container";
import { DeliverableCards } from "@/components/deliverables/deliverable-cards";
import { Card, CardContent } from "@/components/ui/card";
import { db } from "@/lib/db";

export default async function DeliverablesPage() {
  const deliverables = await db.deliverable.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      workflowRun: { select: { title: true } },
    },
  });

  return (
    <>
      <AppHeader
        title="交付物"
        description="AI 生成的产品交付物 — PRD、评审报告、执行计划等"
      />
      <PageContainer>
        {deliverables.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              暂无交付物。{" "}
              <Link href="/workflows/new" className="text-primary underline">
                创建一个工作流
              </Link>
            </CardContent>
          </Card>
        ) : (
          <DeliverableCards
            deliverables={deliverables.map((item) => ({
              id: item.id,
              type: item.type,
              title: item.title,
              content: item.content,
              createdAt: item.createdAt.toISOString(),
              workflowTitle: item.workflowRun.title,
            }))}
          />
        )}
      </PageContainer>
    </>
  );
}
