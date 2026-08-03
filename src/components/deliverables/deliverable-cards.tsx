"use client";

import { useState } from "react";
import { Download, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  downloadDeliverable,
  getDeliverableLabel,
  type DeliverableItem,
} from "@/lib/deliverables/download";

interface DeliverableCardsProps {
  deliverables: DeliverableItem[];
}

export function DeliverableCards({ deliverables }: DeliverableCardsProps) {
  const [active, setActive] = useState<DeliverableItem | null>(null);

  if (deliverables.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">暂无交付物，请先运行 Skill。</p>
    );
  }

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        {deliverables.map((item) => {
          const label = getDeliverableLabel(item.type);

          return (
            <Card
              key={item.id}
              className="cursor-pointer transition-shadow hover:shadow-md"
              onClick={() => setActive(item)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="text-2xl">{label.icon}</span>
                    <div className="min-w-0">
                      <CardTitle className="text-base">{item.title}</CardTitle>
                      {item.workflowTitle && (
                        <p className="mt-1 text-sm text-muted-foreground">
                          {item.workflowTitle}
                        </p>
                      )}
                    </div>
                  </div>
                  <Badge variant="secondary">{label.label}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="line-clamp-4 whitespace-pre-wrap text-sm text-muted-foreground">
                  {item.content.slice(0, 280)}
                  {item.content.length > 280 ? "..." : ""}
                </p>
                <p className="mt-4 text-sm font-medium text-primary">
                  点击查看完整 Markdown
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {active && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setActive(null)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-background shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b px-5 py-4">
              <div className="min-w-0">
                <h2 className="truncate text-lg font-semibold">{active.title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {active.workflowTitle ?? "交付物全文"}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => downloadDeliverable(active)}
                >
                  <Download className="mr-1 h-4 w-4" />
                  下载 .md
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-9 w-9 px-0"
                  onClick={() => setActive(null)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <pre className="flex-1 overflow-auto whitespace-pre-wrap px-5 py-4 text-sm leading-relaxed">
              {active.content}
            </pre>
          </div>
        </div>
      )}
    </>
  );
}
