import type { AgentRole } from "./skill";

export type WorkflowMode = "single" | "full" | "custom";
export type WorkflowStatus =
  | "pending"
  | "running"
  | "in_progress"
  | "completed"
  | "failed"
  | "cancelled";

export type StepStatus = "pending" | "running" | "completed" | "failed";

export interface WorkflowStepDefinition {
  skillSlug: string;
  agentRole: AgentRole;
  stepOrder: number;
}

export interface WorkflowContext {
  idea?: string;
  conceptDoc?: string;
  prd?: string;
  reviewReport?: string;
  executionPlan?: string;
  abTestPlan?: string;
  trackingPlan?: string;
  metadata?: Record<string, unknown>;
}

export interface SSEEvent {
  type:
    | "step_start"
    | "rag_retrieved"
    | "step_output"
    | "step_complete"
    | "workflow_complete"
    | "error";
  stepOrder?: number;
  agent?: string;
  skill?: string;
  message?: string;
  chunkCount?: number;
  outputPreview?: string;
  durationMs?: number;
  deliverableId?: string;
  deliverableCount?: number;
  totalDurationMs?: number;
}
