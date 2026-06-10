"use client";

import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DeleteWorkflowButtonProps {
  workflowId: string;
  title?: string;
  variant?: "outline" | "ghost";
  size?: "default" | "sm";
  iconOnly?: boolean;
  onDeleted?: () => void;
}

export function DeleteWorkflowButton({
  workflowId,
  title,
  variant = "outline",
  size = "sm",
  iconOnly = false,
  onDeleted,
}: DeleteWorkflowButtonProps) {
  const router = useRouter();

  async function handleDelete(event?: React.MouseEvent) {
    event?.preventDefault();
    event?.stopPropagation();

    const label = title ? `「${title}」` : "该工作流";
    if (!window.confirm(`确定要删除${label}吗？此操作不可恢复。`)) {
      return;
    }

    const res = await fetch(`/api/workflows/${workflowId}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      const data = await res.json();
      alert(data.error?.message ?? "删除失败");
      return;
    }

    onDeleted?.();
    router.push("/workflows");
    router.refresh();
  }

  if (iconOnly) {
    return (
      <Button
        type="button"
        variant={variant}
        size="sm"
        className="h-9 w-9 px-0 text-muted-foreground hover:text-red-600"
        onClick={handleDelete}
        title="删除工作流"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className="text-red-600 hover:text-red-700"
      onClick={handleDelete}
    >
      <Trash2 className="mr-1 h-4 w-4" />
      删除
    </Button>
  );
}
