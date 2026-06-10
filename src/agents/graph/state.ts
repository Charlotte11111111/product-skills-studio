import { Annotation } from "@langchain/langgraph";

export const WorkflowState = Annotation.Root({
  workflowRunId: Annotation<string>,
  mode: Annotation<"single" | "full">,
  skillSlug: Annotation<string | null>({
    reducer: (_, next) => next,
    default: () => null,
  }),
  userInput: Annotation<string>,

  abortSignal: Annotation<AbortSignal | null>({
    reducer: (_, next) => next,
    default: () => null,
  }),

  context: Annotation<Record<string, string>>({
    reducer: (prev, next) => ({ ...prev, ...next }),
    default: () => ({}),
  }),

  currentStep: Annotation<number>({
    reducer: (_, next) => next,
    default: () => 0,
  }),
  currentAgent: Annotation<string | null>({
    reducer: (_, next) => next,
    default: () => null,
  }),
  currentSkill: Annotation<string | null>({
    reducer: (_, next) => next,
    default: () => null,
  }),

  ragContext: Annotation<string>({
    reducer: (_, next) => next,
    default: () => "",
  }),

  deliverables: Annotation<
    Array<{
      type: string;
      title: string;
      content: string;
    }>
  >({
    reducer: (prev, next) => [...prev, ...next],
    default: () => [],
  }),

  status: Annotation<"running" | "completed" | "failed">({
    reducer: (_, next) => next,
    default: () => "running" as const,
  }),
  error: Annotation<string | null>({
    reducer: (_, next) => next,
    default: () => null,
  }),

  events: Annotation<
    Array<{
      type: string;
      agent: string;
      message: string;
      timestamp: number;
    }>
  >({
    reducer: (prev, next) => [...prev, ...next],
    default: () => [],
  }),
});

export type WorkflowGraphState = typeof WorkflowState.State;
