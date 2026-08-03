"use client";

import Link from "next/link";
import { AppHeader } from "@/components/layout/app-header";
import { PageContainer } from "@/components/layout/page-container";
import { UsageGuide } from "@/components/dashboard/usage-guide";
import { SkillCards } from "@/components/dashboard/skill-cards";
import { RecentRuns } from "@/components/dashboard/recent-runs";
import { KBStatus } from "@/components/dashboard/kb-status";
import { Button } from "@/components/ui/button";
import { useDemoStore, useHydrated } from "@/lib/demo/hooks";

export default function DashboardPage() {
  const hydrated = useHydrated();
  const store = useDemoStore();

  const recentRuns = [...store.workflows]
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .slice(0, 5)
    .map((run) => ({
      id: run.id,
      title: run.title,
      status: run.status,
      mode: run.mode,
      createdAt: new Date(run.createdAt),
    }));

  const kbStats = {
    documentCount: store.knowledgeDocs.length,
    chunkCount: store.knowledgeDocs.reduce((sum, doc) => sum + doc.chunkCount, 0),
    indexed:
      store.knowledgeDocs.length > 0 &&
      store.knowledgeDocs.every((doc) => Boolean(doc.indexedAt)),
  };

  return (
    <>
      <AppHeader
        title="Product Skills Studio"
        description="作品集 Demo · 数据保存在浏览器本地，无需后端"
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
          {hydrated ? (
            <>
              <RecentRuns runs={recentRuns} />
              <KBStatus
                documentCount={kbStats.documentCount}
                chunkCount={kbStats.chunkCount}
                indexed={kbStats.indexed}
              />
            </>
          ) : (
            <p className="text-sm text-muted-foreground">加载本地数据...</p>
          )}
        </section>
      </PageContainer>
    </>
  );
}
