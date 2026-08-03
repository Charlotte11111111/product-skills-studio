import { getSkillBySlug } from "@/lib/skills/registry";
import { createSeedStore } from "./seed";
import type {
  DemoDeliverable,
  DemoKnowledgeDoc,
  DemoStoreData,
  DemoWorkflow,
  DemoWorkflowStep,
  StepStatus,
  WorkflowStatus,
} from "./types";

const STORAGE_KEY = "pss-demo-store-v1";
const STORE_VERSION = 3 as const;

let memoryCache: DemoStoreData | null = null;
const listeners = new Set<() => void>();

function createId(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function canUseStorage() {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

function migrateStore(parsed: DemoStoreData & { version?: number }): DemoStoreData {
  // Older versions had truncated KB/deliverables — refresh seed content, keep user workflows
  if (parsed.version !== STORE_VERSION) {
    const seed = createSeedStore();
    const userWorkflows = (parsed.workflows ?? []).filter(
      (workflow) => workflow.id !== "wf_demo_onboarding"
    );
    return {
      version: STORE_VERSION,
      workflows: [...seed.workflows, ...userWorkflows],
      knowledgeDocs: seed.knowledgeDocs,
    };
  }
  return parsed as DemoStoreData;
}

function readStore(): DemoStoreData {
  if (memoryCache) return memoryCache;

  if (!canUseStorage()) {
    memoryCache = createSeedStore();
    return memoryCache;
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoStoreData & { version?: number };
      if (parsed && Array.isArray(parsed.workflows)) {
        memoryCache = migrateStore(parsed);
        if (parsed.version !== STORE_VERSION) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryCache));
        }
        return memoryCache;
      }
    }
  } catch {
    // fall through to seed
  }

  memoryCache = createSeedStore();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryCache));
  return memoryCache;
}

function writeStore(next: DemoStoreData) {
  memoryCache = next;
  if (canUseStorage()) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  listeners.forEach((listener) => listener());
}

function update(mutator: (draft: DemoStoreData) => DemoStoreData) {
  const current = readStore();
  writeStore(mutator(structuredClone(current)));
}

export function subscribeDemoStore(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getDemoStoreSnapshot(): DemoStoreData {
  return readStore();
}

export function getDemoStoreServerSnapshot(): DemoStoreData {
  return createSeedStore();
}

export function listWorkflows(): DemoWorkflow[] {
  return [...readStore().workflows].sort(
    (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)
  );
}

export function getWorkflow(id: string): DemoWorkflow | null {
  return readStore().workflows.find((item) => item.id === id) ?? null;
}

export function listDeliverables(): DemoDeliverable[] {
  return readStore()
    .workflows.flatMap((wf) =>
      wf.deliverables.map((item) => ({
        ...item,
        workflowTitle: item.workflowTitle ?? wf.title,
      }))
    )
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}

export function listKnowledgeDocs(): DemoKnowledgeDoc[] {
  return [...readStore().knowledgeDocs];
}

export function getKnowledgeStats() {
  const docs = listKnowledgeDocs();
  return {
    documentCount: docs.length,
    chunkCount: docs.reduce((sum, doc) => sum + doc.chunkCount, 0),
    indexed: docs.length > 0 && docs.every((doc) => Boolean(doc.indexedAt)),
  };
}

export function createWorkflow(input: {
  title: string;
  input: string;
  mode: "single" | "full" | "custom";
  skillSlugs: string[];
  skillSlug?: string;
}): DemoWorkflow {
  const now = new Date().toISOString();
  const workflowId = createId("wf");

  const steps: DemoWorkflowStep[] = input.skillSlugs.map((slug, index) => {
    const skill = getSkillBySlug(slug);
    return {
      id: createId("step"),
      skillSlug: slug,
      agentRole: skill?.agent ?? "product_manager",
      stepOrder: index,
      status: "pending",
      input: "",
      output: "",
    };
  });

  const workflow: DemoWorkflow = {
    id: workflowId,
    title: input.title,
    mode: input.mode,
    status: "pending",
    input: input.input,
    context: "{}",
    skillSlug: input.skillSlug ?? input.skillSlugs[0] ?? null,
    createdAt: now,
    updatedAt: now,
    steps,
    deliverables: [],
  };

  update((draft) => {
    draft.workflows.unshift(workflow);
    return draft;
  });

  return workflow;
}

export function deleteWorkflow(id: string) {
  update((draft) => {
    draft.workflows = draft.workflows.filter((item) => item.id !== id);
    return draft;
  });
}

export function addWorkflowSteps(workflowId: string, skillSlugs: string[]) {
  update((draft) => {
    const workflow = draft.workflows.find((item) => item.id === workflowId);
    if (!workflow) return draft;

    const startOrder = workflow.steps.length;
    skillSlugs.forEach((slug, index) => {
      if (workflow.steps.some((step) => step.skillSlug === slug)) return;
      const skill = getSkillBySlug(slug);
      workflow.steps.push({
        id: createId("step"),
        skillSlug: slug,
        agentRole: skill?.agent ?? "product_manager",
        stepOrder: startOrder + index,
        status: "pending",
        input: "",
        output: "",
      });
    });

    workflow.steps = workflow.steps.map((step, index) => ({
      ...step,
      stepOrder: index,
    }));
    workflow.updatedAt = new Date().toISOString();
    if (workflow.status === "completed") workflow.status = "in_progress";
    return draft;
  });

  return getWorkflow(workflowId);
}

export function reorderWorkflowSteps(workflowId: string, orderedStepIds: string[]) {
  update((draft) => {
    const workflow = draft.workflows.find((item) => item.id === workflowId);
    if (!workflow) return draft;

    const map = new Map(workflow.steps.map((step) => [step.id, step]));
    workflow.steps = orderedStepIds
      .map((id, index) => {
        const step = map.get(id);
        if (!step) return null;
        return { ...step, stepOrder: index };
      })
      .filter(Boolean) as DemoWorkflowStep[];
    workflow.updatedAt = new Date().toISOString();
    return draft;
  });

  return getWorkflow(workflowId);
}

export function deleteWorkflowStep(workflowId: string, stepId: string) {
  update((draft) => {
    const workflow = draft.workflows.find((item) => item.id === workflowId);
    if (!workflow) return draft;

    workflow.steps = workflow.steps
      .filter((step) => step.id !== stepId)
      .map((step, index) => ({ ...step, stepOrder: index }));
    workflow.deliverables = workflow.deliverables.filter(
      (item) => item.workflowStepId !== stepId
    );
    workflow.updatedAt = new Date().toISOString();
    syncWorkflowStatus(workflow);
    return draft;
  });

  return getWorkflow(workflowId);
}

export function setStepStatus(
  workflowId: string,
  stepId: string,
  status: StepStatus,
  patch?: Partial<DemoWorkflowStep>
) {
  update((draft) => {
    const workflow = draft.workflows.find((item) => item.id === workflowId);
    if (!workflow) return draft;
    const step = workflow.steps.find((item) => item.id === stepId);
    if (!step) return draft;

    Object.assign(step, patch, { status });
    workflow.updatedAt = new Date().toISOString();

    if (status === "running") {
      workflow.status = "running";
    } else {
      syncWorkflowStatus(workflow);
    }
    return draft;
  });

  return getWorkflow(workflowId);
}

export function completeStepWithOutput(options: {
  workflowId: string;
  stepId: string;
  output: string;
  deliverableType: string;
  deliverableTitle: string;
}) {
  const now = new Date().toISOString();

  update((draft) => {
    const workflow = draft.workflows.find((item) => item.id === options.workflowId);
    if (!workflow) return draft;
    const step = workflow.steps.find((item) => item.id === options.stepId);
    if (!step) return draft;

    step.status = "completed";
    step.output = options.output;
    step.completedAt = now;
    step.errorMessage = null;

    const deliverable: DemoDeliverable = {
      id: createId("del"),
      workflowRunId: workflow.id,
      workflowStepId: step.id,
      type: options.deliverableType,
      title: options.deliverableTitle,
      content: options.output,
      createdAt: now,
      workflowTitle: workflow.title,
    };

    workflow.deliverables = [
      ...workflow.deliverables.filter((item) => item.workflowStepId !== step.id),
      deliverable,
    ];

    const context = safeParseContext(workflow.context);
    const key = contextKeyForSkill(step.skillSlug);
    if (key) context[key] = options.output;
    workflow.context = JSON.stringify(context);
    workflow.updatedAt = now;
    syncWorkflowStatus(workflow);
    return draft;
  });

  return getWorkflow(options.workflowId);
}

export function upsertKnowledgeDocument(doc: Omit<DemoKnowledgeDoc, "id" | "indexedAt" | "chunkCount"> & {
  id?: string;
  content: string;
}) {
  const now = new Date().toISOString();
  update((draft) => {
    const existing = doc.id
      ? draft.knowledgeDocs.find((item) => item.id === doc.id)
      : draft.knowledgeDocs.find((item) => item.filepath === doc.filepath);

    if (existing) {
      existing.filename = doc.filename;
      existing.category = doc.category;
      existing.filepath = doc.filepath;
      existing.content = doc.content;
      existing.chunkCount = Math.max(1, Math.ceil(doc.content.length / 400));
      existing.indexedAt = now;
    } else {
      draft.knowledgeDocs.unshift({
        id: doc.id ?? createId("kb"),
        filename: doc.filename,
        category: doc.category,
        filepath: doc.filepath,
        content: doc.content,
        chunkCount: Math.max(1, Math.ceil(doc.content.length / 400)),
        indexedAt: now,
      });
    }
    return draft;
  });
}

export function deleteKnowledgeDocument(id: string) {
  update((draft) => {
    draft.knowledgeDocs = draft.knowledgeDocs.filter((item) => item.id !== id);
    return draft;
  });
}

export function searchKnowledge(query: string, topK = 5) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return listKnowledgeDocs()
    .map((doc) => {
      const hay = `${doc.filename}\n${doc.content}`.toLowerCase();
      const score = hay.includes(q) ? 1 : q.split(/\s+/).filter((t) => hay.includes(t)).length * 0.3;
      return { doc, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map(({ doc, score }) => ({
      content: doc.content,
      score,
      metadata: {
        filename: doc.filename,
        category: doc.category,
      },
    }));
}

export function resetDemoStore() {
  writeStore(createSeedStore());
}

function syncWorkflowStatus(workflow: DemoWorkflow) {
  const statuses = workflow.steps.map((step) => step.status);
  let next: WorkflowStatus = "pending";
  if (statuses.length === 0) next = "pending";
  else if (statuses.every((status) => status === "completed")) next = "completed";
  else if (statuses.some((status) => status === "running")) next = "running";
  else if (statuses.some((status) => status === "completed" || status === "failed"))
    next = "in_progress";
  else next = "pending";

  workflow.status = next;
  workflow.completedAt = next === "completed" ? new Date().toISOString() : null;
}

function safeParseContext(raw: string): Record<string, string> {
  try {
    const parsed = JSON.parse(raw) as Record<string, string>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function contextKeyForSkill(slug: string) {
  const map: Record<string, string> = {
    brainstorming: "conceptDoc",
    "write-a-prd": "prd",
    "requirement-review": "reviewReport",
    "writing-plans": "executionPlan",
    "ab-test-setup": "abTestPlan",
    "analytics-tracking": "trackingPlan",
  };
  return map[slug];
}
