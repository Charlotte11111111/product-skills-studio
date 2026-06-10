"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { GripVertical, Plus, Trash2 } from "lucide-react";
import { AppHeader } from "@/components/layout/app-header";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SkillStepPicker } from "@/components/workflows/skill-step-picker";
import { DeleteWorkflowButton } from "@/components/workflows/delete-workflow-button";
import { DeliverableCards } from "@/components/deliverables/deliverable-cards";
import { getSkillBySlug } from "@/lib/skills/registry";
import {
  labelStepStatus,
  labelWorkflowMode,
  labelWorkflowStatus,
} from "@/lib/i18n/labels";
import { AGENT_CONFIGS, type AgentConfig } from "@/types/agent";

interface WorkflowStep {
  id: string;
  skillSlug: string;
  agentRole: string;
  stepOrder: number;
  status: string;
  output: string;
  errorMessage?: string | null;
}

interface WorkflowData {
  id: string;
  title: string;
  mode: string;
  status: string;
  input: string;
  steps: WorkflowStep[];
  deliverables: Array<{
    id: string;
    type: string;
    title: string;
    content: string;
  }>;
}

interface WorkflowBuilderProps {
  workflowId: string;
}

export function WorkflowBuilder({ workflowId }: WorkflowBuilderProps) {
  const [workflow, setWorkflow] = useState<WorkflowData | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [runningStepId, setRunningStepId] = useState<string | null>(null);
  const [showAddSkills, setShowAddSkills] = useState(false);
  const [newSkillSlugs, setNewSkillSlugs] = useState<string[]>([]);
  const [addingSkills, setAddingSkills] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [showDeliverables, setShowDeliverables] = useState(false);

  const loadWorkflow = useCallback(async () => {
    const res = await fetch(`/api/workflows/${workflowId}`);
    const data = await res.json();
    setWorkflow(data);
    setLoading(false);
    return data as WorkflowData;
  }, [workflowId]);

  useEffect(() => {
    loadWorkflow();
  }, [loadWorkflow]);

  async function handleRunStep(stepId: string) {
    setRunningStepId(stepId);
    setError("");

    try {
      const res = await fetch(
        `/api/workflows/${workflowId}/steps/${stepId}/run`,
        { method: "POST" }
      );
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error?.message ?? "运行失败");
      }

      setWorkflow(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "运行失败");
      await loadWorkflow();
    } finally {
      setRunningStepId(null);
    }
  }

  async function handleAddSkills() {
    if (newSkillSlugs.length === 0) return;

    setAddingSkills(true);
    setError("");

    try {
      const res = await fetch(`/api/workflows/${workflowId}/steps`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skillSlugs: newSkillSlugs }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error?.message ?? "添加 Skill 失败");
      }

      setWorkflow(data);
      setNewSkillSlugs([]);
      setShowAddSkills(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "添加 Skill 失败");
    } finally {
      setAddingSkills(false);
    }
  }

  async function handlePauseStep(stepId: string) {
    setError("");

    try {
      const res = await fetch(
        `/api/workflows/${workflowId}/steps/${stepId}/pause`,
        { method: "POST" }
      );
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error?.message ?? "暂停失败");
      }

      setWorkflow(data.run);
      setRunningStepId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "暂停失败");
      await loadWorkflow();
    }
  }

  async function handleDeleteStep(stepId: string, stepName: string) {
    if (!window.confirm(`确定要删除 Skill「${stepName}」吗？`)) {
      return;
    }

    setError("");

    try {
      const res = await fetch(
        `/api/workflows/${workflowId}/steps/${stepId}`,
        { method: "DELETE" }
      );
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error?.message ?? "删除失败");
      }

      setWorkflow(data);
      setActiveStep((current) =>
        Math.min(current, Math.max(data.steps.length - 1, 0))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "删除失败");
    }
  }

  async function handleReorderSteps(nextOrder: WorkflowStep[]) {
    try {
      const res = await fetch(`/api/workflows/${workflowId}/steps`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderedStepIds: nextOrder.map((step) => step.id),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error?.message ?? "排序失败");
      }

      setWorkflow(data);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "排序失败");
    }
  }

  function handleDrop(targetIndex: number) {
    if (!workflow || dragIndex === null || dragIndex === targetIndex) return;

    const steps = [...workflow.steps];
    const dragged = steps[dragIndex];
    const target = steps[targetIndex];

    if (dragged.status !== "pending" || target.status !== "pending") {
      setError("只能拖拽尚未运行的步骤");
      setDragIndex(null);
      return;
    }

    const [moved] = steps.splice(dragIndex, 1);
    steps.splice(targetIndex, 0, moved);
    setDragIndex(null);
    handleReorderSteps(steps);
  }

  if (loading) {
    return (
      <PageContainer>
        <p className="text-muted-foreground">加载工作流...</p>
      </PageContainer>
    );
  }

  if (!workflow) {
    return (
      <PageContainer>
        <p>工作流不存在</p>
      </PageContainer>
    );
  }

  const steps = workflow.steps;
  const currentStep = steps[activeStep];
  const currentOutput =
    currentStep?.output ??
    workflow.deliverables.find((d) => d.title)?.content ??
    "";

  const activeAgent: AgentConfig | undefined = currentStep
    ? AGENT_CONFIGS[currentStep.agentRole as keyof typeof AGENT_CONFIGS]
    : undefined;

  const activeSkill = currentStep
    ? getSkillBySlug(currentStep.skillSlug)
    : undefined;

  return (
    <>
      <AppHeader
        title={workflow.title}
        description={`模式：${labelWorkflowMode(workflow.mode)} · 状态：${labelWorkflowStatus(workflow.status)}`}
        action={
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href="/workflows">← 返回列表</Link>
            </Button>
            {workflow.deliverables.length > 0 && (
              <Button
                variant="outline"
                onClick={() => setShowDeliverables((value) => !value)}
              >
                {showDeliverables ? "隐藏交付物" : "查看交付物"}
              </Button>
            )}
            <DeleteWorkflowButton
              workflowId={workflow.id}
              title={workflow.title}
              variant="outline"
            />
          </div>
        }
      />
      <PageContainer>
        {error && (
          <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {showDeliverables && workflow.deliverables.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">交付物</CardTitle>
            </CardHeader>
            <CardContent>
              <DeliverableCards deliverables={workflow.deliverables} />
            </CardContent>
          </Card>
        )}

        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAddSkills((value) => !value)}
          >
            <Plus className="mr-1 h-4 w-4" />
            添加 Skill
          </Button>
          <span className="text-xs text-muted-foreground">
            拖拽步骤可调整尚未运行的 Skill 顺序
          </span>
        </div>

        {showAddSkills && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-base">追加 Skill</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <SkillStepPicker
                selectedSlugs={newSkillSlugs}
                onChange={setNewSkillSlugs}
                excludeSlugs={steps.map((step) => step.skillSlug)}
              />
              <div className="flex gap-2">
                <Button
                  onClick={handleAddSkills}
                  disabled={addingSkills || newSkillSlugs.length === 0}
                >
                  {addingSkills ? "添加中..." : "确认添加"}
                </Button>
                <Button variant="outline" onClick={() => setShowAddSkills(false)}>
                  取消
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="mb-8 space-y-3">
          {steps.map((step, index) => {
            const skill = getSkillBySlug(step.skillSlug);
            const emoji =
              step.status === "completed"
                ? "✅"
                : step.status === "running"
                  ? "🔄"
                  : step.status === "failed"
                    ? "❌"
                    : "○";
            const isRunning = runningStepId === step.id;
            const canRun =
              (step.status === "pending" || step.status === "failed") &&
              !runningStepId &&
              workflow.status !== "running";
            const canDelete = step.status !== "running";

            return (
              <div
                key={step.id}
                draggable={step.status === "pending"}
                onDragStart={() => setDragIndex(index)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => handleDrop(index)}
                className={`flex flex-wrap items-center gap-3 rounded-lg border p-3 transition-colors ${
                  activeStep === index ? "border-primary bg-primary/5" : ""
                }`}
              >
                {step.status === "pending" && (
                  <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-muted-foreground" />
                )}
                <button
                  type="button"
                  onClick={() => setActiveStep(index)}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                >
                  <span>{emoji}</span>
                  <span className="text-sm font-medium">
                    {index + 1}. {skill?.name ?? step.skillSlug}
                  </span>
                  <Badge variant="secondary" className="text-xs">
                    {labelStepStatus(step.status)}
                  </Badge>
                </button>
                <div className="flex items-center gap-2">
                  {isRunning && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handlePauseStep(step.id)}
                    >
                      ⏸ 暂停
                    </Button>
                  )}
                  <Button
                    size="sm"
                    disabled={!canRun || isRunning}
                    onClick={() => handleRunStep(step.id)}
                  >
                    {isRunning
                      ? "运行中..."
                      : step.status === "failed"
                        ? "↻ 重新运行"
                        : step.status === "completed"
                          ? "已完成"
                          : "▶ 开始运行"}
                  </Button>
                  {canDelete && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-muted-foreground hover:text-red-600"
                      onClick={() =>
                        handleDeleteStep(
                          step.id,
                          skill?.name ?? step.skillSlug
                        )
                      }
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Agent 状态</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {currentStep && (
                <>
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{activeAgent?.icon ?? "🤖"}</span>
                    <span className="font-medium">
                      {activeAgent?.displayName ?? currentStep.agentRole}
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Skill：{activeSkill?.name ?? currentStep.skillSlug}
                  </div>
                  <Badge
                    variant={
                      currentStep.status === "completed" ? "default" : "secondary"
                    }
                  >
                    {labelStepStatus(currentStep.status)}
                  </Badge>
                  {currentStep.errorMessage && (
                    <p className="text-sm text-red-500">
                      {currentStep.errorMessage}
                    </p>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">输出结果</CardTitle>
            </CardHeader>
            <CardContent>
              {currentOutput ? (
                <pre className="max-h-[500px] overflow-auto whitespace-pre-wrap text-sm">
                  {currentOutput}
                </pre>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {runningStepId
                    ? "Agent 正在生成..."
                    : "点击「开始运行」执行当前 Skill"}
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </PageContainer>
    </>
  );
}
