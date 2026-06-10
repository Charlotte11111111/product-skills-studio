import Link from "next/link";
import { AppHeader } from "@/components/layout/app-header";
import { PageContainer } from "@/components/layout/page-container";
import { SkillCards } from "@/components/dashboard/skill-cards";

export default function SkillsPage() {
  return (
    <>
      <AppHeader
        title="Skill 库"
        description="6 个可复用的 Product Skill，每个由专属 Agent 执行"
      />
      <PageContainer>
        <SkillCards />
      </PageContainer>
    </>
  );
}
