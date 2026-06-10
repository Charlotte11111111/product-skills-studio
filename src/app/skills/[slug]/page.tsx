import Link from "next/link";
import { AppHeader } from "@/components/layout/app-header";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import {
  SkillNotFound,
  SkillRunForm,
} from "@/components/skills/skill-run-form";
import { getSkillBySlug, SKILL_REGISTRY } from "@/lib/skills/registry";

export default async function SkillRunPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const skill = getSkillBySlug(slug);

  if (!skill) {
    return (
      <PageContainer>
        <SkillNotFound />
      </PageContainer>
    );
  }

  return (
    <>
      <AppHeader
        title={skill.name}
        description={skill.description}
        action={
          <Button variant="outline" asChild>
            <Link href="/skills">← 返回</Link>
          </Button>
        }
      />
      <PageContainer>
        <SkillRunForm skill={skill} />
      </PageContainer>
    </>
  );
}

export function generateStaticParams() {
  return SKILL_REGISTRY.map((skill) => ({ slug: skill.slug }));
}
