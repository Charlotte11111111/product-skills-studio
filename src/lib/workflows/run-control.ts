const runningSteps = new Map<string, AbortController>();

export function registerStepRun(stepId: string): AbortSignal {
  const existing = runningSteps.get(stepId);
  if (existing) {
    existing.abort();
  }

  const controller = new AbortController();
  runningSteps.set(stepId, controller);
  return controller.signal;
}

export function pauseStepRun(stepId: string): boolean {
  const controller = runningSteps.get(stepId);
  if (!controller) return false;
  controller.abort();
  runningSteps.delete(stepId);
  return true;
}

export function clearStepRun(stepId: string) {
  runningSteps.delete(stepId);
}

export function isStepRunning(stepId: string) {
  return runningSteps.has(stepId);
}

export function isAbortError(error: unknown) {
  if (!(error instanceof Error)) return false;
  return (
    error.name === "AbortError" ||
    error.message.toLowerCase().includes("abort")
  );
}
