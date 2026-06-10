export const WORKFLOW_MODE_LABELS: Record<string, string> = {
  full: "全流程",
  custom: "自定义",
  single: "单 Skill",
};

export const WORKFLOW_STATUS_LABELS: Record<string, string> = {
  pending: "待开始",
  running: "运行中",
  in_progress: "进行中",
  completed: "已完成",
  failed: "失败",
  cancelled: "已取消",
};

export const STEP_STATUS_LABELS: Record<string, string> = {
  pending: "待运行",
  running: "运行中",
  completed: "已完成",
  failed: "失败",
};

export const INPUT_TYPE_LABELS: Record<string, string> = {
  idea: "产品想法",
  concept: "产品概念",
  prd: "PRD",
};

export const OUTPUT_TYPE_LABELS: Record<string, string> = {
  concept_doc: "产品概念文档",
  prd: "PRD",
  review_report: "评审报告",
  execution_plan: "执行计划",
  ab_test_plan: "A/B 实验方案",
  tracking_plan: "埋点方案",
};

export function labelWorkflowMode(mode: string) {
  return WORKFLOW_MODE_LABELS[mode] ?? mode;
}

export function labelWorkflowStatus(status: string) {
  return WORKFLOW_STATUS_LABELS[status] ?? status;
}

export function labelStepStatus(status: string) {
  return STEP_STATUS_LABELS[status] ?? status;
}
