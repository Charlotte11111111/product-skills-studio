"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AppHeader } from "@/components/layout/app-header";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  SkillStepPicker,
  useFullWorkflowSlugs,
} from "@/components/workflows/skill-step-picker";
import { createWorkflow } from "@/lib/demo/store";

export function NewWorkflowForm() {
  const router = useRouter();
  const fullSlugs = useFullWorkflowSlugs();

  // Demo：默认不预选任何 Skill
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);
  const [title, setTitle] = useState("");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCreate() {
    if (!title || input.length < 10) {
      setError("请填写标题和输入内容（至少 10 个字符）");
      return;
    }

    if (selectedSlugs.length === 0) {
      setError("请至少选择一个 Skill");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const isFullPreset =
        selectedSlugs.length === fullSlugs.length &&
        selectedSlugs.every((slug, index) => slug === fullSlugs[index]);

      const run = createWorkflow({
        mode: isFullPreset ? "full" : selectedSlugs.length === 1 ? "single" : "custom",
        skillSlugs: selectedSlugs,
        skillSlug: selectedSlugs[0],
        title,
        input,
      });

      router.push(`/workflows/${run.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "未知错误");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <AppHeader title="新建工作流" description="自由搭配 Skill，逐步手动运行（数据保存在浏览器本地）" />
      <PageContainer>
        <div className="mx-auto max-w-3xl space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>选择 Skill 组合</CardTitle>
              <CardDescription>
                默认不预选。点击添加 Skill，拖拽调整顺序；也可使用全流程预设。
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedSlugs(fullSlugs)}
                >
                  使用全流程预设（6 步）
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedSlugs([])}
                >
                  清空选择
                </Button>
              </div>
              <SkillStepPicker
                selectedSlugs={selectedSlugs}
                onChange={setSelectedSlugs}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>项目信息</CardTitle>
              <CardDescription>
                描述你的产品想法或需求背景，将作为每个 Skill 运行的基础输入
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <input
                type="text"
                placeholder="项目标题，例如：SaaS 用户 onboarding 优化"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
              <Textarea
                placeholder="描述你的产品想法、目标用户、要解决的问题..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                rows={8}
              />
              {error && <p className="text-sm text-red-500">{error}</p>}
              <Button onClick={handleCreate} disabled={loading} size="lg">
                {loading ? "创建中..." : "创建工作流"}
              </Button>
              <p className="text-xs text-muted-foreground">
                创建后数据写入浏览器 localStorage，不依赖后端。详情页可逐步点击「开始运行」查看 Demo 产出。
              </p>
            </CardContent>
          </Card>
        </div>
      </PageContainer>
    </>
  );
}
