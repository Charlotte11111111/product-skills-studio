import { DELIVERABLE_LABELS, type DeliverableType } from "@/types/deliverable";

export interface DeliverableItem {
  id: string;
  type: string;
  title: string;
  content: string;
  createdAt?: string;
  workflowTitle?: string;
}

export function sanitizeFilename(name: string) {
  return name.replace(/[\\/:*?"<>|]/g, "-").trim() || "deliverable";
}

export function downloadDeliverable(item: DeliverableItem) {
  const label =
    DELIVERABLE_LABELS[item.type as DeliverableType]?.label ?? item.type;
  const filename = `${sanitizeFilename(item.title || label)}.md`;
  const blob = new Blob([item.content], {
    type: "text/markdown;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function getDeliverableLabel(type: string) {
  return (
    DELIVERABLE_LABELS[type as DeliverableType] ?? {
      label: type,
      icon: "📄",
    }
  );
}
