export type WorkflowStatus =
  | "pending"
  | "running"
  | "in_progress"
  | "completed"
  | "failed"
  | "cancelled";

export type StepStatus = "pending" | "running" | "completed" | "failed";

export interface DemoWorkflowStep {
  id: string;
  skillSlug: string;
  agentRole: string;
  stepOrder: number;
  status: StepStatus;
  input: string;
  output: string;
  errorMessage?: string | null;
  startedAt?: string | null;
  completedAt?: string | null;
}

export interface DemoDeliverable {
  id: string;
  workflowRunId: string;
  workflowStepId?: string | null;
  type: string;
  title: string;
  content: string;
  createdAt: string;
  workflowTitle?: string;
}

export interface DemoWorkflow {
  id: string;
  title: string;
  mode: "single" | "full" | "custom";
  status: WorkflowStatus;
  input: string;
  context: string;
  skillSlug?: string | null;
  createdAt: string;
  updatedAt: string;
  completedAt?: string | null;
  steps: DemoWorkflowStep[];
  deliverables: DemoDeliverable[];
}

export interface DemoKnowledgeDoc {
  id: string;
  filename: string;
  category: string;
  filepath: string;
  chunkCount: number;
  indexedAt: string;
  content: string;
}

export interface DemoStoreData {
  version: 3;
  workflows: DemoWorkflow[];
  knowledgeDocs: DemoKnowledgeDoc[];
}
