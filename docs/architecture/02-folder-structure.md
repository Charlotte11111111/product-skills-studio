# 2. 目录结构

## 2.1 完整目录树

```
product-skills-studio/
│
├── README.md
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
├── next.config.ts
├── tailwind.config.ts
├── postcss.config.mjs
├── components.json                 # shadcn/ui 配置
├── .env.example
├── .gitignore
│
├── docs/
│   └── architecture/               # 架构文档（本目录）
│       ├── 01-system-architecture.md
│       ├── 02-folder-structure.md
│       ├── 03-database-schema.md
│       ├── 04-langgraph-workflow.md
│       ├── 05-page-structure.md
│       ├── 06-api-design.md
│       ├── 07-mvp-roadmap.md
│       └── 08-development-tasks.md
│
├── skills/                         # 复用自 lego/skills
│   ├── brainstorming.md
│   ├── write-a-prd.md
│   ├── requirement-review/
│   │   └── SKILL.md
│   ├── writing-plans/
│   │   ├── SKILL.md
│   │   └── plan-document-reviewer-prompt.md
│   ├── ab-test-setup/
│   │   ├── SKILL.md
│   │   ├── references/
│   │   └── evals/
│   └── analytics-tracking/
│       ├── SKILL.md
│       ├── references/
│       └── evals/
│
├── knowledge-base/                 # RAG 源文档
│   ├── prd-templates/
│   │   └── standard-prd-template.md
│   ├── requirement-review-checklists/
│   │   └── prd-completeness-checklist.md
│   ├── analytics-standards/
│   │   └── event-naming-conventions.md
│   ├── ab-test-best-practices/
│   │   └── experiment-design-guide.md
│   └── case-studies/
│       └── saas-onboarding-case.md
│
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│
├── data/                           # 运行时数据（gitignore）
│   ├── app.db
│   └── chroma/
│
├── scripts/
│   ├── seed-knowledge-base.ts      # 索引 KB → ChromaDB
│   └── seed-demo-data.ts           # 演示用 Workflow 数据
│
└── src/
    ├── app/                        # Next.js App Router
    │   ├── layout.tsx
    │   ├── page.tsx                # Dashboard
    │   ├── globals.css
    │   │
    │   ├── workflows/
    │   │   ├── page.tsx            # Workflow 列表
    │   │   ├── new/page.tsx        # 新建 Workflow
    │   │   └── [id]/page.tsx       # Workflow Builder（核心页）
    │   │
    │   ├── skills/
    │   │   ├── page.tsx            # Skills 目录
    │   │   └── [slug]/page.tsx     # 单 Skill 执行页
    │   │
    │   ├── knowledge/
    │   │   └── page.tsx            # 知识库管理 & 搜索
    │   │
    │   ├── deliverables/
    │   │   ├── page.tsx            # 交付物列表
    │   │   └── [id]/page.tsx       # 交付物详情 & 导出
    │   │
    │   └── api/
    │       ├── skills/
    │       │   ├── route.ts                    # GET 列出 Skills
    │       │   └── [slug]/run/route.ts         # POST 单 Skill 执行
    │       │
    │       ├── workflows/
    │       │   ├── route.ts                    # GET/POST Workflow
    │       │   ├── [id]/route.ts               # GET 详情
    │       │   ├── [id]/run/route.ts           # POST 启动全流程
    │       │   └── [id]/stream/route.ts        # GET SSE 进度流
    │       │
    │       ├── knowledge/
    │       │   ├── route.ts                    # GET 文档列表
    │       │   ├── search/route.ts             # POST 语义搜索
    │       │   └── reindex/route.ts            # POST 重建索引
    │       │
    │       └── deliverables/
    │           ├── route.ts                    # GET 列表
    │           ├── [id]/route.ts               # GET 详情
    │           └── [id]/export/route.ts          # GET 导出 bundle
    │
    ├── components/
    │   ├── ui/                     # shadcn/ui 基础组件
    │   ├── layout/
    │   │   ├── app-sidebar.tsx
    │   │   ├── app-header.tsx
    │   │   └── page-container.tsx
    │   ├── dashboard/
    │   │   ├── skill-cards.tsx
    │   │   ├── recent-runs.tsx
    │   │   └── kb-status.tsx
    │   ├── workflow/
    │   │   ├── workflow-stepper.tsx
    │   │   ├── agent-status-card.tsx
    │   │   ├── step-output-panel.tsx
    │   │   └── workflow-input-form.tsx
    │   ├── knowledge/
    │   │   ├── document-list.tsx
    │   │   └── search-interface.tsx
    │   └── deliverables/
    │       ├── deliverable-card.tsx
    │       └── markdown-preview.tsx
    │
    ├── agents/                     # LangGraph 多 Agent 层
    │   ├── graph/
    │   │   ├── full-workflow.ts    # 全流程 StateGraph
    │   │   ├── single-skill.ts     # 单 Skill 子图
    │   │   └── state.ts            # 共享 State 类型
    │   │
    │   ├── nodes/
    │   │   ├── coordinator.ts
    │   │   ├── business-analyst.ts
    │   │   ├── product-manager.ts
    │   │   ├── qa-reviewer.ts
    │   │   └── data-analyst.ts
    │   │
    │   ├── prompts/
    │   │   ├── coordinator.ts
    │   │   ├── business-analyst.ts
    │   │   ├── product-manager.ts
    │   │   ├── qa-reviewer.ts
    │   │   └── data-analyst.ts
    │   │
    │   └── tools/
    │       ├── load-skill.ts       # 读取 skills/ 目录
    │       ├── save-deliverable.ts
    │       └── retrieve-knowledge.ts
    │
    ├── rag/
    │   ├── chroma-client.ts        # ChromaDB 连接
    │   ├── embedder.ts             # Embedding 封装
    │   ├── indexer.ts              # 文档分块 & 索引
    │   └── retriever.ts            # 语义检索
    │
    ├── lib/
    │   ├── db.ts                   # Prisma client
    │   ├── ai/
    │   │   ├── client.ts           # LLM 客户端（Claude/OpenAI 切换）
    │   │   └── streaming.ts        # SSE 工具
    │   ├── skills/
    │   │   ├── registry.ts         # Skill 元数据注册表
    │   │   └── loader.ts           # Skill 文件加载器
    │   ├── workflows/
    │   │   ├── definitions.ts      # 预定义工作流步骤
    │   │   └── runner.ts           # Workflow 执行入口
    │   └── utils.ts
    │
    └── types/
        ├── skill.ts
        ├── workflow.ts
        ├── agent.ts
        └── deliverable.ts
```

## 2.2 关键目录说明

### `skills/` — 方法论层

从 `/Users/charlotte/Documents/claude-workspace/AGENTS/lego/skills` 复制，**不在运行时修改**。Agent 通过 `load-skill.ts` 工具读取内容作为 Prompt 注入。

### `knowledge-base/` — RAG 源数据

Markdown 格式的领域知识，按 category 分目录。通过 `scripts/seed-knowledge-base.ts` 索引到 ChromaDB。

### `src/agents/` — 编排层

LangGraph StateGraph 定义在这里。每个 node 对应一个 Agent，edges 由 Coordinator 动态路由。

### `src/app/api/` — API 层

Next.js Route Handlers，薄层：参数校验 → 调用 lib/workflows/runner → 返回 JSON/SSE。

### `data/` — 运行时（.gitignore）

SQLite 数据库和 ChromaDB 持久化目录，本地开发自动生成。

## 2.3 命名约定

| 类型 | 约定 | 示例 |
|------|------|------|
| Skill slug | kebab-case | `requirement-review` |
| Agent node | camelCase | `businessAnalystNode` |
| API route | kebab-case 路径 | `/api/workflows/[id]/run` |
| DB model | PascalCase | `WorkflowRun` |
| Component | PascalCase | `WorkflowStepper.tsx` |
| Knowledge category | snake_case | `prd_templates` |
