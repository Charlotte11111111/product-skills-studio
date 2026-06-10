import { WorkflowBuilder } from "@/components/workflows/workflow-builder";

export default async function WorkflowBuilderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <WorkflowBuilder workflowId={id} />;
}
