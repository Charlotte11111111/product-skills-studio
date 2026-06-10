# 6. API 设计

## 6.1 API 概览

Base URL: `/api`

| Method | Path | 说明 |
|--------|------|------|
| GET | `/skills` | 列出所有 Skill |
| POST | `/skills/[slug]/run` | 单 Skill 执行 |
| GET | `/workflows` | 列出 Workflow Runs |
| POST | `/workflows` | 创建 Workflow Run |
| GET | `/workflows/[id]` | 获取 Workflow 详情 |
| POST | `/workflows/[id]/run` | 启动 Workflow 执行 |
| GET | `/workflows/[id]/stream` | SSE 进度流 |
| GET | `/knowledge` | 列出知识库文档 |
| POST | `/knowledge/search` | 语义搜索 |
| POST | `/knowledge/reindex` | 重建索引 |
| GET | `/deliverables` | 列出交付物 |
| GET | `/deliverables/[id]` | 获取交付物详情 |
| GET | `/deliverables/[id]/export` | 导出交付物 |

## 6.2 详细接口

### GET `/api/skills`

列出所有可用 Skill 及其元数据。

**Response 200:**

```json
{
  "skills": [
    {
      "slug": "brainstorming",
      "name": "Brainstorming",
      "description": "将模糊想法转化为结构化产品概念",
      "agent": "business_analyst",
      "inputType": "idea",
      "outputType": "concept_doc",
      "icon": "💡"
    }
  ]
}
```

---

### POST `/api/skills/[slug]/run`

单 Skill 模式执行。

**Request:**

```json
{
  "input": "我想做一个帮助 SaaS 公司优化 onboarding 流程的工具",
  "title": "SaaS Onboarding Tool"
}
```

**Response 202:**

```json
{
  "workflowRunId": "clx123abc",
  "status": "running",
  "streamUrl": "/api/workflows/clx123abc/stream"
}
```

---

### POST `/api/workflows`

创建新的 Workflow Run。

**Request (Full Workflow):**

```json
{
  "mode": "full",
  "title": "SaaS Onboarding Tool",
  "input": "我想做一个帮助 SaaS 公司优化 onboarding 流程的工具，目标用户是 B2B SaaS 的产品经理..."
}
```

**Request (Single Skill):**

```json
{
  "mode": "single",
  "skillSlug": "write-a-prd",
  "title": "Mobile Banking PRD",
  "input": "为 mobile banking app 编写余额查看功能的 PRD"
}
```

**Response 201:**

```json
{
  "id": "clx123abc",
  "title": "SaaS Onboarding Tool",
  "mode": "full",
  "status": "pending",
  "steps": [
    { "skillSlug": "brainstorming", "agentRole": "business_analyst", "stepOrder": 0, "status": "pending" },
    { "skillSlug": "write-a-prd", "agentRole": "product_manager", "stepOrder": 1, "status": "pending" }
  ],
  "createdAt": "2026-06-08T08:00:00Z"
}
```

---

### POST `/api/workflows/[id]/run`

启动 Workflow 执行（异步）。

**Response 202:**

```json
{
  "id": "clx123abc",
  "status": "running",
  "streamUrl": "/api/workflows/clx123abc/stream"
}
```

**Error 409:** Workflow 已在运行中

---

### GET `/api/workflows/[id]/stream`

SSE 事件流，实时推送 Workflow 进度。

**Headers:**

```
Content-Type: text/event-stream
Cache-Control: no-cache
Connection: keep-alive
```

**Events:**

```
event: step_start
data: {"stepOrder":0,"agent":"business_analyst","skill":"brainstorming","message":"开始 Brainstorming"}

event: rag_retrieved
data: {"stepOrder":0,"chunkCount":3,"categories":["case_studies"]}

event: step_output
data: {"stepOrder":0,"outputPreview":"# 产品概念：SaaS Onboarding Optimizer\n\n## 问题陈述\n..."}

event: step_complete
data: {"stepOrder":0,"durationMs":12400,"deliverableId":"clx456def"}

event: workflow_complete
data: {"deliverableCount":6,"totalDurationMs":89000}
```

---

### GET `/api/workflows/[id]`

获取 Workflow 完整状态。

**Response 200:**

```json
{
  "id": "clx123abc",
  "title": "SaaS Onboarding Tool",
  "mode": "full",
  "status": "completed",
  "input": "...",
  "context": {
    "conceptDoc": "...",
    "prd": "...",
    "reviewReport": "..."
  },
  "steps": [
    {
      "id": "step1",
      "skillSlug": "brainstorming",
      "agentRole": "business_analyst",
      "stepOrder": 0,
      "status": "completed",
      "output": "...",
      "metadata": { "durationMs": 12400, "ragChunks": 3, "tokensUsed": 2800 }
    }
  ],
  "deliverables": [
    { "id": "del1", "type": "concept_doc", "title": "SaaS Onboarding Optimizer Concept" },
    { "id": "del2", "type": "prd", "title": "PRD: SaaS Onboarding Redesign" }
  ]
}
```

---

### POST `/api/knowledge/search`

语义搜索知识库。

**Request:**

```json
{
  "query": "PRD template user stories format",
  "categories": ["prd_templates"],
  "topK": 5
}
```

**Response 200:**

```json
{
  "results": [
    {
      "content": "## User Stories\n\nEach user story follows the format...",
      "metadata": {
        "filename": "standard-prd-template.md",
        "category": "prd_templates",
        "chunkIndex": 2
      },
      "score": 0.89
    }
  ]
}
```

---

### POST `/api/knowledge/reindex`

重建 ChromaDB 索引。

**Response 200:**

```json
{
  "documentsProcessed": 5,
  "chunksCreated": 26,
  "durationMs": 3200
}
```

---

### GET `/api/deliverables/[id]/export`

导出交付物。

**Query Params:**
- `format`: `markdown` (default) | `json` | `zip`

**Response 200 (markdown):**

```
Content-Type: text/markdown
Content-Disposition: attachment; filename="prd-saas-onboarding.md"
```

**Response 200 (zip):** 包含 Workflow 所有 Deliverables 的 ZIP bundle

## 6.3 错误响应格式

```json
{
  "error": {
    "code": "WORKFLOW_ALREADY_RUNNING",
    "message": "Workflow clx123abc is already running",
    "status": 409
  }
}
```

| Code | HTTP | 说明 |
|------|------|------|
| `INVALID_INPUT` | 400 | 输入校验失败 |
| `SKILL_NOT_FOUND` | 404 | Skill slug 不存在 |
| `WORKFLOW_NOT_FOUND` | 404 | Workflow 不存在 |
| `WORKFLOW_ALREADY_RUNNING` | 409 | 重复启动 |
| `AGENT_TIMEOUT` | 504 | Agent 步骤超时 |
| `LLM_ERROR` | 502 | LLM API 调用失败 |
| `RAG_INDEX_ERROR` | 500 | 知识库索引失败 |

## 6.4 请求校验

```typescript
// Zod schemas

const CreateWorkflowSchema = z.object({
  mode: z.enum(["single", "full"]),
  skillSlug: z.string().optional(),
  title: z.string().min(1).max(200),
  input: z.string().min(10).max(10000),
}).refine(
  (data) => data.mode === "full" || data.skillSlug,
  { message: "skillSlug required for single mode" }
);

const SearchKnowledgeSchema = z.object({
  query: z.string().min(1).max(500),
  categories: z.array(z.string()).optional(),
  topK: z.number().int().min(1).max(20).default(5),
});
```

## 6.5 速率限制（作品集可选）

- 单用户并发 Workflow: 1
- LLM 调用间隔: 无（本地 demo）
- 生产部署建议: 10 req/min per IP
