export type DeliverableType =
  | "concept_doc"
  | "prd"
  | "review_report"
  | "execution_plan"
  | "ab_test_plan"
  | "tracking_plan";

export const DELIVERABLE_LABELS: Record<
  DeliverableType,
  { label: string; icon: string }
> = {
  concept_doc: { label: "产品概念", icon: "💡" },
  prd: { label: "PRD", icon: "📄" },
  review_report: { label: "评审报告", icon: "🔍" },
  execution_plan: { label: "执行计划", icon: "📋" },
  ab_test_plan: { label: "AB 实验方案", icon: "🧪" },
  tracking_plan: { label: "埋点方案", icon: "📊" },
};

export interface DeliverableSummary {
  id: string;
  type: DeliverableType;
  title: string;
  createdAt: string;
  workflowRunId: string;
}
