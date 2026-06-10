"use client";

import { Suspense } from "react";
import { NewWorkflowForm } from "@/components/workflows/new-workflow-form";

export default function NewWorkflowPage() {
  return (
    <Suspense>
      <NewWorkflowForm />
    </Suspense>
  );
}
