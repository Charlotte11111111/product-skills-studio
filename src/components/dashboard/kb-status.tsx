import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface KBStatusProps {
  documentCount?: number;
  chunkCount?: number;
  indexed?: boolean;
}

export function KBStatus({
  documentCount = 0,
  chunkCount = 0,
  indexed = false,
}: KBStatusProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">知识库</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">文档数</span>
          <span className="font-medium">📚 {documentCount}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">分块数</span>
          <span className="font-medium">🔍 {chunkCount}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">状态</span>
          <span className="font-medium">
            {indexed ? "✅ 已索引" : "⏳ 未索引"}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
