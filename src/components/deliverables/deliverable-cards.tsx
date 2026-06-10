"use client";

import { Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
  if (deliverables.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">暂无交付物，请先运行 Skill。</p>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {deliverables.map((item) => {
        const label = getDeliverableLabel(item.type);

        return (
          <Card
            key={item.id}
            className="cursor-pointer transition-shadow hover:shadow-md"
            onClick={() => downloadDeliverable(item)}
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
              <div className="mt-4 flex items-center gap-2 text-sm font-medium text-primary">
                <Download className="h-4 w-4" />
                点击下载 Markdown 文件
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
