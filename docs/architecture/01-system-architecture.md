# 1. 系统架构

## 1.1 架构概览

Product Skills Studio 采用 **前后端一体 + AI 编排层 + 知识检索层** 的三层架构，适合单人用 Cursor 快速迭代的作品集项目。

```mermaid
flowchart TB
    subgraph Client["Frontend (Next.js)"]
        Dashboard[Dashboard]
        WorkflowBuilder[Workflow Builder]
        KBPage[Knowledge Base]
        Deliverables[Deliverables]
    end

    subgraph API["API Layer (Next.js Route Handlers)"]
        SkillsAPI["/api/skills/*"]
        WorkflowAPI["/api/workflows/*"]
        KBAPI["/api/knowledge/*"]
        DeliverablesAPI["/api/deliverables/*"]
    end

    subgraph Orchestration["Agent Orchestration (LangGraph)"]
        Coordinator[Coordinator Agent]
        BA[Business Analyst Agent]
        PM[Product Manager Agent]
        QA[QA Reviewer Agent]
        DA[Data Analyst Agent]
    end

    subgraph RAG["Knowledge Layer (ChromaDB)"]
        Embed[Embedding Service]
        Chroma[(ChromaDB)]
        MDFiles[Markdown KB]
    end

    subgraph Storage["Persistence (SQLite + Prisma)"]
        DB[(SQLite)]
    end

    Client --> API
    API --> Orchestration
    Orchestration --> RAG
    Orchestration --> Storage
    RAG --> MDFiles
    API --> Storage
```

## 1.2 核心设计原则

### 单一职责 Agent

每个 Agent 拥有**独立的系统提示、工具集和输出 Schema**，避免「同一个 Prompt 换名字」的反模式。

| Agent | 职责 | 输入 | 输出 |
|-------|------|------|------|
| Coordinator | 工作流编排、上下文传递、交付物汇总 | 用户意图、Workflow 配置 | 步骤调度指令、最终 Export |
| Business Analyst | 问题发现、用户分析、机会评估 | 原始 Idea | 产品概念文档 |
| Product Manager | PRD 撰写、方案设计 | 概念文档 + RAG 模板 | PRD Markdown |
| QA Reviewer | 需求评审、风险识别 | PRD | 评审报告 |
| Data Analyst | 埋点方案、实验设计 | PRD + 执行计划 | Tracking Plan + AB Test Plan |

### Skill 与 Agent 的映射

```
Skill File (skills/)          Agent Executor
─────────────────────         ─────────────────────
brainstorming.md         →    Business Analyst
write-a-prd.md           →    Product Manager
requirement-review/      →    QA Reviewer
writing-plans/           →    Product Manager (plan mode)
ab-test-setup/           →    Data Analyst (experiment mode)
analytics-tracking/      →    Data Analyst (tracking mode)
```

Skill 文件作为 **Prompt 模板 + 方法论约束**，Agent 在执行时注入 RAG 上下文。

### 两种运行模式

**Mode 1 — 单 Skill 执行**

```
User Input → Skill Router → Single Agent → Deliverable
```

**Mode 2 — 全流程工作流**

```
Idea → BA → PM(PRD) → QA → PM(Plan) → DA(AB) → DA(Tracking) → Export
         ↑__________________________________________|
                    Coordinator 传递上下文
```

## 1.3 数据流

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant API as API Route
    participant C as Coordinator
    participant A as Specialist Agent
    participant R as RAG
    participant DB as Database

    U->>FE: 提交 Idea / 选择 Skill
    FE->>API: POST /api/workflows/run
    API->>DB: 创建 WorkflowRun
    API->>C: 启动 LangGraph

    loop 每个 Workflow Step
        C->>R: retrieve(skill, query)
        R-->>C: 相关文档 chunks
        C->>A: invoke(context + rag + skill prompt)
        A-->>C: structured output
        C->>DB: 保存 StepOutput
        C->>FE: SSE 推送进度
    end

    C->>DB: 汇总 Deliverables
    C-->>FE: WorkflowComplete
    FE-->>U: 展示交付物
```

## 1.4 RAG 架构

```
knowledge-base/
├── prd-templates/          → collection: "prd_templates"
├── requirement-review-checklists/
├── analytics-standards/
├── ab-test-best-practices/
└── case-studies/
```

**索引流程：**

1. `scripts/seed-knowledge-base.ts` 读取 Markdown 文件
2. 按 heading 分 chunk（512 tokens, 64 overlap）
3. OpenAI `text-embedding-3-small` 或本地 `all-MiniLM-L6-v2` 生成 embedding
4. 写入 ChromaDB collection，metadata 含 category + filename

**检索流程：**

1. Agent 步骤触发时，用当前上下文生成 query
2. 语义搜索 top-k=5，按 category 过滤
3. 注入 Agent system prompt 的 `<knowledge_context>` 区块

## 1.5 技术选型理由

| 组件 | 选择 | 理由 |
|------|------|------|
| Next.js App Router | ✅ | 全栈一体，API + UI 同仓库，部署简单 |
| SQLite + Prisma | ✅ | 零配置，作品集 demo 友好 |
| ChromaDB | ✅ | 轻量本地向量库，无需外部服务 |
| LangGraph | ✅ | 显式状态机，多 Agent 编排可读性强 |
| shadcn/ui | ✅ | 快速搭建专业 UI，面试 demo 观感好 |
| SSE | ✅ | 工作流进度实时推送，比 WebSocket 简单 |

## 1.6 部署架构（作品集）

```
Vercel (Frontend + API)
    ├── Environment: ANTHROPIC_API_KEY
    ├── SQLite → 生产可换 Turso/PlanetScale
    └── ChromaDB → 生产可换 Pinecone 或持久化 volume

本地开发
    ├── localhost:3000
    ├── ./data/chroma/ (向量库)
    └── ./data/app.db (SQLite)
```

## 1.7 安全与边界

- API Key 仅存服务端 `.env.local`，永不暴露前端
- 用户输入做长度限制（max 10k chars）
- Workflow 步骤超时 120s，防止 runaway agent
- Deliverables 存储为 Markdown，支持导出 JSON bundle
