"use client";

import { useEffect, useRef, useState } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  getResponseErrorMessage,
  readJsonResponse,
} from "@/lib/http/safe-json";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface ApiErrorBody {
  error?: { message?: string };
}

const CATEGORIES = [
  { key: "all", label: "全部" },
  { key: "prd_templates", label: "PRD 模板" },
  { key: "requirement_review_checklists", label: "评审清单" },
  { key: "analytics_standards", label: "数据分析" },
  { key: "ab_test_best_practices", label: "A/B 实验" },
  { key: "case_studies", label: "案例研究" },
];

const UPLOAD_CATEGORIES = CATEGORIES.filter((cat) => cat.key !== "all");

interface KnowledgeDocument {
  id: string;
  filename: string;
  category: string;
  categoryLabel: string;
  filepath: string;
  chunkCount: number;
  indexedAt: string | null;
}

interface DocumentPreview {
  filename: string;
  categoryLabel: string;
  content: string;
  chunkCount: number;
  indexedAt: string | null;
}

export default function KnowledgePage() {
  const [documents, setDocuments] = useState<KnowledgeDocument[]>([]);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<
    Array<{ content: string; score: number; metadata: { filename: string } }>
  >([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [indexing, setIndexing] = useState(false);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [preview, setPreview] = useState<DocumentPreview | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadCategory, setUploadCategory] = useState("prd_templates");
  const [uploadFilename, setUploadFilename] = useState("");
  const [uploadContent, setUploadContent] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function loadDocuments() {
    setLoadingDocs(true);
    try {
      const res = await fetch("/api/knowledge");
      const { data } = await readJsonResponse<{ documents?: KnowledgeDocument[] }>(res);
      setDocuments(data?.documents ?? []);
    } finally {
      setLoadingDocs(false);
    }
  }

  useEffect(() => {
    loadDocuments();
  }, []);

  async function handleSearch() {
    if (!query) return;

    const res = await fetch("/api/knowledge/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query,
        categories: activeCategory === "all" ? undefined : [activeCategory],
      }),
    });

    const { data, text } = await readJsonResponse<{ results?: typeof results }>(res);
    if (!res.ok) {
      alert(getResponseErrorMessage(res, data, text));
      return;
    }
    setResults(data?.results ?? []);
  }

  async function handleReindex() {
    setIndexing(true);
    try {
      const res = await fetch("/api/knowledge/reindex", { method: "POST" });
      const { data, text } = await readJsonResponse<
        ApiErrorBody & {
          documentsProcessed?: number;
          chunksCreated?: number;
          embeddingMode?: string;
        }
      >(res);

      if (!res.ok) {
        throw new Error(getResponseErrorMessage(res, data, text));
      }

      const modeNote =
        data?.embeddingMode === "local"
          ? "\n\n注意：Embedding API 不可用，已使用本地关键词回退模式（语义检索效果较弱）。"
          : "";

      alert(
        `索引完成：${data?.documentsProcessed ?? 0} 篇文档，${data?.chunksCreated ?? 0} 个分块${modeNote}`
      );
      await loadDocuments();
    } catch (error) {
      alert(error instanceof Error ? error.message : "索引失败，请检查 OPENAI_API_KEY。");
    } finally {
      setIndexing(false);
    }
  }

  async function handleUpload() {
    if (!uploadFilename.trim() || uploadContent.trim().length < 20) {
      alert("请填写文件名和内容（至少 20 字符）");
      return;
    }

    setUploading(true);
    try {
      const res = await fetch("/api/knowledge/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: uploadCategory,
          filename: uploadFilename,
          content: uploadContent,
          indexNow: true,
        }),
      });
      const { data, text } = await readJsonResponse<
        ApiErrorBody & { chunksCreated?: number }
      >(res);

      if (!res.ok) {
        throw new Error(getResponseErrorMessage(res, data, text));
      }

      alert(`文档已添加并索引，共 ${data?.chunksCreated ?? 0} 个分块`);
      setUploadFilename("");
      setUploadContent("");
      setShowUpload(false);
      await loadDocuments();
    } catch (error) {
      alert(error instanceof Error ? error.message : "添加失败");
    } finally {
      setUploading(false);
    }
  }

  async function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".md")) {
      alert("请上传 Markdown（.md）文件");
      return;
    }

    const content = await file.text();
    setUploadFilename(file.name);
    setUploadContent(content);
    setShowUpload(true);
    event.target.value = "";
  }

  async function handlePreview(doc: KnowledgeDocument) {
    setPreviewLoading(true);
    try {
      const params = new URLSearchParams();
      if (doc.id.includes("/")) {
        params.set("filepath", doc.filepath);
      } else {
        params.set("id", doc.id);
      }

      const res = await fetch(`/api/knowledge/preview?${params.toString()}`);
      const { data, text } = await readJsonResponse<
        ApiErrorBody & DocumentPreview
      >(res);

      if (!res.ok) {
        throw new Error(getResponseErrorMessage(res, data, text));
      }

      setPreview({
        filename: data!.filename,
        categoryLabel: data!.categoryLabel,
        content: data!.content,
        chunkCount: data!.chunkCount,
        indexedAt: data!.indexedAt,
      });
    } catch (error) {
      alert(error instanceof Error ? error.message : "预览失败");
    } finally {
      setPreviewLoading(false);
    }
  }

  const filteredDocs =
    activeCategory === "all"
      ? documents
      : documents.filter((doc) => doc.category === activeCategory);

  return (
    <>
      <AppHeader
        title="知识库"
        description="团队规范与模板 — 通过语义检索增强 Skill 输出"
        action={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowUpload((v) => !v)}>
              + 添加文档
            </Button>
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
            >
              上传 .md
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".md,text/markdown"
              className="hidden"
              onChange={handleFileUpload}
            />
            <Button onClick={handleReindex} disabled={indexing}>
              {indexing ? "索引中..." : "重新索引全部"}
            </Button>
          </div>
        }
      />
      <PageContainer>
        <Card className="mb-6 border-primary/20 bg-primary/[0.03]">
          <CardHeader>
            <CardTitle className="text-base">索引是做什么的？</CardTitle>
            <CardDescription>
              索引会把 Markdown 文档切分成小块，并通过 Embedding
              存入本地 SQLite 向量库。Skill
              运行时不会通读全部文档，而是按你的输入<strong>语义检索最相关的 5 段</strong>作为参考，注入到
              Agent 提示词中。
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            <ul className="list-disc space-y-1 pl-5">
              <li>添加或修改文档后，需重新索引（或添加时自动索引）才能被检索到</li>
              <li>索引需要 OPENAI_API_KEY；若代理不支持 Embedding（如 wuzuapi），会自动使用本地回退</li>
              <li>这与 Skill 自身的 SKILL.md 是两套东西 — Skill 方法论文件会完整加载</li>
            </ul>
          </CardContent>
        </Card>

        {showUpload && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-base">手动添加文档</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium">分类</label>
                  <select
                    value={uploadCategory}
                    onChange={(e) => setUploadCategory(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    {UPLOAD_CATEGORIES.map((cat) => (
                      <option key={cat.key} value={cat.key}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium">文件名</label>
                  <input
                    type="text"
                    placeholder="my-template.md"
                    value={uploadFilename}
                    onChange={(e) => setUploadFilename(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium">Markdown 内容</label>
                <Textarea
                  value={uploadContent}
                  onChange={(e) => setUploadContent(e.target.value)}
                  rows={10}
                  placeholder="# 文档标题&#10;&#10;在此粘贴或编辑 Markdown 内容..."
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleUpload} disabled={uploading}>
                  {uploading ? "保存并索引中..." : "保存并索引"}
                </Button>
                <Button variant="outline" onClick={() => setShowUpload(false)}>
                  取消
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="mb-6 flex gap-2">
          <input
            type="text"
            placeholder="搜索知识库..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="flex h-10 flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
          <Button onClick={handleSearch}>搜索</Button>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <Button
              key={cat.key}
              variant={activeCategory === cat.key ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveCategory(cat.key)}
            >
              {cat.label}
            </Button>
          ))}
        </div>

        {results.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">搜索结果</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {results.map((r, i) => (
                <div key={i} className="rounded-md border p-3">
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-sm font-medium">
                      {r.metadata.filename}
                    </span>
                    <Badge variant="outline">
                      相关度：{r.score.toFixed(2)}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {r.content.slice(0, 300)}...
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">文档列表</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingDocs ? (
                <p className="text-sm text-muted-foreground">加载中...</p>
              ) : filteredDocs.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  暂无文档，请添加或上传 Markdown 文件
                </p>
              ) : (
                <ul className="space-y-2">
                  {filteredDocs.map((doc) => (
                    <li key={`${doc.id}-${doc.filepath}`}>
                      <button
                        type="button"
                        onClick={() => handlePreview(doc)}
                        className="flex w-full items-center justify-between rounded-md p-2 text-left hover:bg-accent"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm">📄 {doc.filename}</div>
                          <div className="text-xs text-muted-foreground">
                            {doc.categoryLabel}
                          </div>
                        </div>
                        <Badge variant="secondary">
                          {doc.chunkCount > 0
                            ? `${doc.chunkCount} 个分块`
                            : "未索引"}
                        </Badge>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">文档预览</CardTitle>
            </CardHeader>
            <CardContent>
              {previewLoading ? (
                <p className="text-sm text-muted-foreground">加载预览...</p>
              ) : preview ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{preview.filename}</span>
                    <Badge variant="outline">{preview.categoryLabel}</Badge>
                    {preview.chunkCount > 0 && (
                      <Badge variant="secondary">
                        {preview.chunkCount} 个分块
                      </Badge>
                    )}
                  </div>
                  <pre className="max-h-[600px] overflow-auto whitespace-pre-wrap rounded-md border bg-muted/30 p-4 text-sm">
                    {preview.content}
                  </pre>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  点击左侧文档查看完整内容
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </PageContainer>
    </>
  );
}
