import type { DemoKnowledgeDoc, DemoStoreData, DemoWorkflow } from "./types";
import { createFullKnowledgeDocs } from "./knowledge-docs.generated";
import { DEMO_DELIVERABLE_CONTENT } from "./deliverable-content.generated";

const DEMO_WF_ID = "wf_demo_onboarding";

const STEP_IDS = {
  brainstorm: "step_demo_brainstorm",
  prd: "step_demo_prd",
  review: "step_demo_review",
  plan: "step_demo_plan",
  ab: "step_demo_ab",
  tracking: "step_demo_tracking",
} as const;

const CONCEPT = DEMO_DELIVERABLE_CONTENT.concept;
const PRD = DEMO_DELIVERABLE_CONTENT.prd;
const REVIEW = DEMO_DELIVERABLE_CONTENT.review;
const PLAN = DEMO_DELIVERABLE_CONTENT.plan;
const AB = DEMO_DELIVERABLE_CONTENT.ab;
const TRACKING = DEMO_DELIVERABLE_CONTENT.tracking;

export function createSeedWorkflows(): DemoWorkflow[] {
  const now = new Date().toISOString();
  const created = new Date(Date.now() - 86400000 * 2).toISOString();
  const title = "SaaS 用户 Onboarding 优化";

  const steps = [
    {
      id: STEP_IDS.brainstorm,
      skillSlug: "brainstorming",
      agentRole: "business_analyst",
      output: CONCEPT,
    },
    {
      id: STEP_IDS.prd,
      skillSlug: "write-a-prd",
      agentRole: "product_manager",
      output: PRD,
    },
    {
      id: STEP_IDS.review,
      skillSlug: "requirement-review",
      agentRole: "qa_reviewer",
      output: REVIEW,
    },
    {
      id: STEP_IDS.plan,
      skillSlug: "writing-plans",
      agentRole: "product_manager",
      output: PLAN,
    },
    {
      id: STEP_IDS.ab,
      skillSlug: "ab-test-setup",
      agentRole: "data_analyst",
      output: AB,
    },
    {
      id: STEP_IDS.tracking,
      skillSlug: "analytics-tracking",
      agentRole: "data_analyst",
      output: TRACKING,
    },
  ] as const;

  const deliverableMeta = [
    {
      id: "del_demo_concept",
      stepId: STEP_IDS.brainstorm,
      type: "concept_doc",
      title: "产品概念文档",
      content: CONCEPT,
    },
    {
      id: "del_demo_prd",
      stepId: STEP_IDS.prd,
      type: "prd",
      title: "PRD",
      content: PRD,
    },
    {
      id: "del_demo_review",
      stepId: STEP_IDS.review,
      type: "review_report",
      title: "需求评审报告",
      content: REVIEW,
    },
    {
      id: "del_demo_plan",
      stepId: STEP_IDS.plan,
      type: "execution_plan",
      title: "执行计划",
      content: PLAN,
    },
    {
      id: "del_demo_ab",
      stepId: STEP_IDS.ab,
      type: "ab_test_plan",
      title: "A/B 实验方案",
      content: AB,
    },
    {
      id: "del_demo_tracking",
      stepId: STEP_IDS.tracking,
      type: "tracking_plan",
      title: "埋点方案",
      content: TRACKING,
    },
  ] as const;

  const workflow: DemoWorkflow = {
    id: DEMO_WF_ID,
    title,
    mode: "full",
    status: "completed",
    input:
      "我们是一款 B2B 项目管理 SaaS。新用户注册后大量流失，希望做引导式 onboarding，提升激活与 Day-7 留存。",
    context: JSON.stringify({
      conceptDoc: CONCEPT,
      prd: PRD,
      reviewReport: REVIEW,
      executionPlan: PLAN,
      abTestPlan: AB,
      trackingPlan: TRACKING,
    }),
    createdAt: created,
    updatedAt: now,
    completedAt: now,
    steps: steps.map((step, index) => ({
      id: step.id,
      skillSlug: step.skillSlug,
      agentRole: step.agentRole,
      stepOrder: index,
      status: "completed" as const,
      input: "",
      output: step.output,
      startedAt: created,
      completedAt: index === steps.length - 1 ? now : created,
    })),
    deliverables: deliverableMeta.map((item, index) => ({
      id: item.id,
      workflowRunId: DEMO_WF_ID,
      workflowStepId: item.stepId,
      type: item.type,
      title: item.title,
      content: item.content,
      createdAt: index === deliverableMeta.length - 1 ? now : created,
      workflowTitle: title,
    })),
  };

  return [workflow];
}

export function createSeedKnowledge(): DemoKnowledgeDoc[] {
  return createFullKnowledgeDocs(new Date().toISOString());
}

export function createSeedStore(): DemoStoreData {
  return {
    version: 3,
    workflows: createSeedWorkflows(),
    knowledgeDocs: createSeedKnowledge(),
  };
}
