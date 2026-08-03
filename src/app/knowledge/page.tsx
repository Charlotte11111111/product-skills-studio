"use client";

import { useMemo, useRef, useState } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useDemoStore, useHydrated } from "@/lib/demo/hooks";
import {
  deleteKnowledgeDocument,
  searchKnowledge,
  upsertKnowledgeDocument,
} from "@/lib/demo/store";

const CATEGORY_LABELS: Record<string, string> = {
  prd_templates: "PRD 模板",
  requirement_review_checklists: "评审清单",
  analytics_standards: "数据分析",
  ab_test_best_practices: "A/B 实验",
  case_studies: "案例研究",
};

const CATEGORIES = [
  { key: "all", label: "全部" },
  ...Object.entries(CATEGORY_LABELS).map(([key, label]) => ({ key, label })),
];

export default function KnowledgePage() {
  const hydrated = useHydrated();
  const store = useDemoStore();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<
    Array<{ content: string; score: number; metadata: { filename: string } }>
  >([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editFilename, setEditFilename] = useState("");
  const [editCategory, setEditCategory] = useState("prd_templates");
  const [editContent, setEditContent] = useState("");
  const [showUpload, setShowUpload] = useState(false);
  const [uploadFilename, setUploadFilename] = useState("");
  const [uploadCategory, setUploadCategory] = useState("prd_templates");
  const [uploadContent, setUploadContent] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const documents = useMemo(() => {
    return store.knowledgeDocs
      .filter((doc) => activeCategory === "all" || doc.category === activeCategory)
      .map((doc) => ({
        ...doc,
        categoryLabel: CATEGORY_LABELS[doc.category] ?? doc.category,
      }));
  }, [store.knowledgeDocs, activeCategory]);

  const selected = store.knowledgeDocs.find((doc) => doc.id === selectedId) ?? null;

  function handleSearch() {
    setResults(searchKnowledge(query));
  }

  function openDoc(id: string) {
    const doc = store.knowledgeDocs.find((item) => item.id === id);
    if (!doc) return;
    setSelectedId(id);
    setIsEditing(false);
    setEditFilename(doc.filename);
    setEditCategory(doc.category);
    setEditContent(doc.content);
  }

  function handleSaveEdit() {
    if (!selected) return;
    upsertKnowledgeDocument({
      id: selected.id,
      filename: editFilename.trim() || selected.filename,
      category: editCategory,
      filepath: `${editCategory}/${editFilename.trim() || selected.filename}`,
      content: editContent,
    });
    setIsEditing(false);
  }

  function handleDelete() {
    if (!selected) return;
    if (!window.confirm(`确定删除「${selected.filename}」吗？`)) return;
    deleteKnowledgeDocument(selected.id);
    setSelectedId(null);
    setIsEditing(false);
  }

  function handleUpload() {
    const filename = uploadFilename.trim() || "untitled.md";
    const safeName = filename.endsWith(".md") ? filename : `${filename}.md`;
    upsertKnowledgeDocument({
      filename: safeName,
      category: uploadCategory,
      filepath: `${uploadCategory}/${safeName}`,
      content: uploadContent || "# 新文档\n",
    });
    setShowUpload(false);
    setUploadFilename("");
    setUploadContent("");
  }

  async function handleFilePick(file: File | null) {
    if (!file) return;
    const text = await file.text();
    setUploadFilename(file.name);
    setUploadContent(text);
  }

  return (
    <>
      <AppHeader
        title="知识库"
        description="示例文档保存在浏览器本地，支持预览 / 搜索 / 上传（Demo）"
        action={
          <Button size="sm" onClick={() => setShowUpload((v) => !v)}>
            {showUpload ? "关闭上传" : "+ 上传文档"}
          </Button>
        }
      />
      <PageContainer>
        {!hydrated ? (
          <p className="text-sm text-muted-foreground">加载本地知识库...</p>
        ) : (
          <div className="space-y-6">
            {showUpload && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">上传到本地知识库</CardTitle>
                  <CardDescription>仅写入浏览器 localStorage</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      placeholder="文件名.md"
                      value={uploadFilename}
                      onChange={(e) => setUploadFilename(e.target.value)}
                      className="flex h-10 min-w-[200px] flex-1 rounded-md border px-3 text-sm"
                    />
                    <select
                      value={uploadCategory}
                      onChange={(e) => setUploadCategory(e.target.value)}
                      className="h-10 rounded-md border px-3 text-sm"
                    >
                      {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                    </select>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".md,.txt"
                      className="hidden"
                      onChange={(e) => handleFilePick(e.target.files?.[0] ?? null)}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      选择文件
                    </Button>
                  </div>
                  <Textarea
                    rows={6}
                    value={uploadContent}
                    onChange={(e) => setUploadContent(e.target.value)}
                    placeholder="粘贴 Markdown 内容..."
                  />
                  <Button onClick={handleUpload}>保存到本地</Button>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="text-base">检索</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex gap-2">
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="搜索关键词..."
                    className="flex h-10 flex-1 rounded-md border px-3 text-sm"
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  />
                  <Button onClick={handleSearch}>搜索</Button>
                </div>
                {results.length > 0 && (
                  <ul className="space-y-2">
                    {results.map((item, index) => (
                      <li key={`${item.metadata.filename}-${index}`} className="rounded-md border p-3 text-sm">
                        <div className="mb-1 font-medium">{item.metadata.filename}</div>
                        <pre className="whitespace-pre-wrap text-xs text-muted-foreground">
                          {item.content.slice(0, 240)}
                        </pre>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setActiveCategory(cat.key)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                    activeCategory === cat.key
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    文档列表（{documents.length}）
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {documents.map((doc) => (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => openDoc(doc.id)}
                      className={`flex w-full items-start justify-between rounded-lg border p-3 text-left ${
                        selectedId === doc.id ? "border-primary bg-primary/5" : ""
                      }`}
                    >
                      <div>
                        <div className="text-sm font-medium">{doc.filename}</div>
                        <div className="mt-1 text-xs text-muted-foreground">
                          {doc.chunkCount} chunks
                        </div>
                      </div>
                      <Badge variant="secondary">{doc.categoryLabel}</Badge>
                    </button>
                  ))}
                  {documents.length === 0 && (
                    <p className="text-sm text-muted-foreground">该分类暂无文档</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-base">预览 / 编辑</CardTitle>
                  {selected && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setIsEditing((v) => !v)}
                      >
                        {isEditing ? "取消" : "编辑"}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={handleDelete}>
                        删除
                      </Button>
                    </div>
                  )}
                </CardHeader>
                <CardContent>
                  {!selected ? (
                    <p className="text-sm text-muted-foreground">选择左侧文档查看内容</p>
                  ) : isEditing ? (
                    <div className="space-y-3">
                      <input
                        value={editFilename}
                        onChange={(e) => setEditFilename(e.target.value)}
                        className="flex h-10 w-full rounded-md border px-3 text-sm"
                      />
                      <select
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value)}
                        className="h-10 w-full rounded-md border px-3 text-sm"
                      >
                        {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                          <option key={key} value={key}>
                            {label}
                          </option>
                        ))}
                      </select>
                      <Textarea
                        rows={14}
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                      />
                      <Button onClick={handleSaveEdit}>保存</Button>
                    </div>
                  ) : (
                    <pre className="max-h-[480px] overflow-auto whitespace-pre-wrap text-sm">
                      {selected.content}
                    </pre>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </PageContainer>
    </>
  );
}
