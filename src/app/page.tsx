import Link from "next/link";
import { AppHeader } from "@/components/layout/app-header";
import { PageContainer } from "@/components/layout/page-container";
import { UsageGuide } from "@/components/dashboard/usage-guide";
import { SkillCards } from "@/components/dashboard/skill-cards";
import { RecentRuns } from "@/components/dashboard/recent-runs";
import { KBStatus } from "@/components/dashboard/kb-status";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import { getKnowledgeBaseStats } from "@/lib/knowledge/documents";

export default async function DashboardPage() {
  const [recentRuns, kbStats] = await Promise.all([
    db.workflowRun.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    getKnowledgeBaseStats(),
  ]);

  return (
    <>
      <AppHeader
        title="Product Skills Studio"
        description="将产品方法论转化为 AI 工作流，产出专业交付物"
        action={
          <Button asChild>
            <Link href="/workflows/new">+ 新建工作流</Link>
          </Button>
        }
      />
      <PageContainer>
        <UsageGuide />

        <section className="mb-8">
          <h2 className="mb-4 text-lg font-semibold">可用 Skill</h2>
          <SkillCards />
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <RecentRuns runs={recentRuns} />
          <KBStatus
            documentCount={kbStats.documentCount}
            chunkCount={kbStats.chunkCount}
            indexed={kbStats.indexed}
          />
        </section>
      </PageContainer>
    </>
  );
}
