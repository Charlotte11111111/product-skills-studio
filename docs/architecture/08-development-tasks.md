# 8. 开发任务清单（执行顺序）

> 按顺序执行，每个 Task 完成后 commit。使用 Cursor Agent 模式逐步推进。

---

## Phase 1: Foundation

### Task 1: 项目初始化

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`, `postcss.config.mjs`, `.env.example`, `.gitignore`

**Steps:**
- [ ] 运行 `pnpm create next-app` 或使用已有 scaffold
- [ ] 安装核心依赖：`@prisma/client`, `@langchain/langgraph`, `@langchain/anthropic`, `@langchain/openai`, `chromadb`, `zod`
- [ ] 安装 UI 依赖：`tailwindcss`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`
- [ ] 初始化 shadcn/ui：`pnpm dlx shadcn@latest init`
- [ ] 添加 shadcn 组件：`button`, `card`, `badge`, `textarea`, `tabs`, `progress`, `separator`
- [ ] 创建 `.env.example` 和 `.gitignore`（含 `data/`, `.env.local`）
- [ ] 验证 `pnpm dev` 启动成功

---

### Task 2: 数据库 Setup

**Files:**
- Create: `prisma/schema.prisma`, `src/lib/db.ts`

**Steps:**
- [ ] 编写 Prisma Schema（参考 03-database-schema.md）
- [ ] 设置 `DATABASE_URL="file:../data/app.db"`
- [ ] 创建 `src/lib/db.ts` Prisma client singleton
- [ ] 运行 `pnpm db:push`
- [ ] 验证数据库文件生成在 `data/app.db`

---

### Task 3: 类型定义

**Files:**
- Create: `src/types/skill.ts`, `src/types/workflow.ts`, `src/types/agent.ts`, `src/types/deliverable.ts`

**Steps:**
- [ ] 定义 Skill, WorkflowRun, WorkflowStep, Deliverable 类型
- [ ] 定义 AgentRole, DeliverableType, WorkflowStatus 枚举
- [ ] 定义 SSE Event 类型
- [ ] 定义 API Request/Response 类型

---

### Task 4: Skill Registry & Loader

**Files:**
- Create: `src/lib/skills/registry.ts`, `src/lib/skills/loader.ts`
- Create: `src/app/api/skills/route.ts`

**Steps:**
- [ ] 在 registry.ts 注册 6 个 Skill 元数据（slug, name, agent, inputType, outputType）
- [ ] 在 loader.ts 实现读取 skills/ 目录下的 SKILL.md / .md 文件
- [ ] 实现 GET `/api/skills` 返回 Skill 列表
- [ ] 测试 API 返回正确数据

---

### Task 5: 基础 Layout & Dashboard

**Files:**
- Create: `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`
- Create: `src/components/layout/app-sidebar.tsx`, `app-header.tsx`, `page-container.tsx`
- Create: `src/components/dashboard/skill-cards.tsx`, `recent-runs.tsx`, `kb-status.tsx`

**Steps:**
- [ ] 实现 Sidebar 导航（5 个链接 + KB 状态）
- [ ] 实现 Dashboard 页面：Hero + Skill Cards + Recent Runs + KB Status
- [ ] Skill Cards 展示 6 个 Skill，点击跳转
- [ ] 验证所有导航链接可用

**Commit:** `feat: project foundation with dashboard and skill registry`

---

## Phase 2: Single Skill Execution

### Task 6: LLM Client

**Files:**
- Create: `src/lib/ai/client.ts`, `src/lib/ai/streaming.ts`

**Steps:**
- [ ] 实现 Claude/OpenAI 可切换的 LLM client
- [ ] 环境变量：`AI_PROVIDER=anthropic|openai`, `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`
- [ ] 默认模型：Claude Sonnet / GPT-4o
- [ ] 实现 streaming 辅助函数
- [ ] 编写简单测试调用验证 API Key 有效

---

### Task 7: 单 Agent 执行器

**Files:**
- Create: `src/agents/nodes/business-analyst.ts`, `product-manager.ts`, `qa-reviewer.ts`, `data-analyst.ts`
- Create: `src/agents/prompts/*.ts`
- Create: `src/lib/workflows/runner.ts`

**Steps:**
- [ ] 为每个 Agent 编写独立 system prompt（参考 04-langgraph-workflow.md）
- [ ] 实现 `runSingleSkill(slug, input)` 函数
- [ ] 加载 Skill 文件 → 组装 Prompt → 调用 LLM → 返回结构化输出
- [ ] 保存 WorkflowRun + WorkflowStep + Deliverable 到 DB

---

### Task 8: 单 Skill API & 页面

**Files:**
- Create: `src/app/api/skills/[slug]/run/route.ts`
- Create: `src/app/skills/page.tsx`, `src/app/skills/[slug]/page.tsx`
- Create: `src/components/workflow/workflow-input-form.tsx`, `step-output-panel.tsx`

**Steps:**
- [ ] POST `/api/skills/[slug]/run` — 创建 WorkflowRun + 执行
- [ ] Skills 目录页展示所有 Skill
- [ ] 单 Skill 页：输入框 + Run 按钮 + Markdown 输出
- [ ] 测试：Brainstorming 和 Write PRD 两个 Skill

**Commit:** `feat: single skill execution with LLM integration`

---

## Phase 3: RAG Knowledge Base

### Task 9: 知识库种子文档

**Files:**
- Create: `knowledge-base/prd-templates/standard-prd-template.md`
- Create: `knowledge-base/requirement-review-checklists/prd-completeness-checklist.md`
- Create: `knowledge-base/analytics-standards/event-naming-conventions.md`
- Create: `knowledge-base/ab-test-best-practices/experiment-design-guide.md`
- Create: `knowledge-base/case-studies/saas-onboarding-case.md`

**Steps:**
- [ ] 编写 5 个高质量 Markdown 文档（每个 200-500 行）
- [ ] 确保内容专业、可直接被 RAG 检索使用
- [ ] 文档结构清晰，有明确的 heading 层级

---

### Task 10: ChromaDB 索引 & 检索

**Files:**
- Create: `src/rag/chroma-client.ts`, `embedder.ts`, `indexer.ts`, `retriever.ts`
- Create: `scripts/seed-knowledge-base.ts`

**Steps:**
- [ ] 实现 ChromaDB client 连接（persist to `./data/chroma/`）
- [ ] 实现 Markdown 分块（按 heading, 512 tokens, 64 overlap）
- [ ] 实现 embedding（OpenAI text-embedding-3-small）
- [ ] 编写 seed 脚本：`pnpm kb:seed`
- [ ] 实现 retriever：语义搜索 + category 过滤
- [ ] 验证检索结果相关性

---

### Task 11: RAG 集成到 Agent

**Files:**
- Modify: `src/agents/nodes/*.ts`, `src/lib/workflows/runner.ts`
- Create: `src/agents/tools/retrieve-knowledge.ts`

**Steps:**
- [ ] Agent 执行前自动 RAG 检索
- [ ] 将检索结果注入 `<knowledge_context>` 区块
- [ ] 记录 RAG metadata 到 WorkflowStep
- [ ] 对比测试：有/无 RAG 的输出质量差异

---

### Task 12: Knowledge Base 页面 & API

**Files:**
- Create: `src/app/knowledge/page.tsx`, `src/app/api/knowledge/route.ts`, `search/route.ts`, `reindex/route.ts`
- Create: `src/components/knowledge/document-list.tsx`, `search-interface.tsx`

**Steps:**
- [ ] GET `/api/knowledge` — 文档列表
- [ ] POST `/api/knowledge/search` — 语义搜索
- [ ] POST `/api/knowledge/reindex` — 重建索引
- [ ] Knowledge 页面：搜索 + 分类过滤 + 文档列表
- [ ] Dashboard KB Status 组件连接真实数据

**Commit:** `feat: RAG knowledge base with ChromaDB indexing and search`

---

## Phase 4: Multi-Agent Workflow

### Task 13: LangGraph State & Graph

**Files:**
- Create: `src/agents/graph/state.ts`, `full-workflow.ts`, `single-skill.ts`

**Steps:**
- [ ] 定义 WorkflowState Annotation
- [ ] 实现 Coordinator node
- [ ] 实现 4 个 Specialist nodes
- [ ] 实现条件路由逻辑
- [ ] 编译 Full Workflow Graph
- [ ] 编译 Single Skill Graph
- [ ] 单元测试：mock LLM 验证 Graph 流转

---

### Task 14: Workflow API

**Files:**
- Create: `src/app/api/workflows/route.ts`, `[id]/route.ts`, `[id]/run/route.ts`, `[id]/stream/route.ts`
- Create: `src/lib/workflows/definitions.ts`

**Steps:**
- [ ] POST `/api/workflows` — 创建 Workflow（含 steps 预生成）
- [ ] GET `/api/workflows/[id]` — 详情
- [ ] POST `/api/workflows/[id]/run` — 启动 LangGraph 执行
- [ ] GET `/api/workflows/[id]/stream` — SSE 事件流
- [ ] 步骤输出持久化到 DB
- [ ] 测试全流程 API

---

### Task 15: Workflow Builder 页面

**Files:**
- Create: `src/app/workflows/page.tsx`, `new/page.tsx`, `[id]/page.tsx`
- Create: `src/components/workflow/workflow-stepper.tsx`, `agent-status-card.tsx`

**Steps:**
- [ ] Workflow 列表页
- [ ] 新建 Workflow 页（选择 mode + 输入）
- [ ] Workflow Builder 页：
  - Stepper 进度条
  - Agent Status Card（当前 Agent + RAG + 耗时）
  - Output Panel（Markdown 实时渲染）
  - SSE 连接 + 状态更新
- [ ] 测试：Idea → 全流程 → 6 个 Deliverables

**Commit:** `feat: multi-agent LangGraph workflow with SSE streaming`

---

## Phase 5: Polish & Portfolio

### Task 16: Deliverables 页面 & 导出

**Files:**
- Create: `src/app/deliverables/page.tsx`, `[id]/page.tsx`
- Create: `src/app/api/deliverables/route.ts`, `[id]/route.ts`, `[id]/export/route.ts`
- Create: `src/components/deliverables/deliverable-card.tsx`, `markdown-preview.tsx`

**Steps:**
- [ ] Deliverables 列表页（按 type 过滤）
- [ ] Deliverable 详情页（Markdown 渲染）
- [ ] 导出 API：Markdown / JSON / ZIP
- [ ] Workflow Builder 添加 "Export All" 按钮

---

### Task 17: Dashboard 完善 & Demo 数据

**Files:**
- Create: `scripts/seed-demo-data.ts`
- Modify: `src/app/page.tsx`, dashboard components

**Steps:**
- [ ] Recent Runs 连接真实 DB 数据
- [ ] KB Status 连接真实索引数据
- [ ] 编写 Demo 数据 seed 脚本（1 个完整 Workflow + 6 Deliverables）
- [ ] Quick Start 按钮：一键创建 Demo Workflow

---

### Task 18: 部署 & 文档

**Files:**
- Modify: `README.md`
- Create: `vercel.json` (if needed)

**Steps:**
- [ ] 确保所有页面无 broken state
- [ ] README 完善：Quick Start + 架构亮点 + Demo 截图
- [ ] 部署到 Vercel
- [ ] 验证线上 Demo 可用
- [ ] 准备面试 Demo Script（5 分钟版）

**Commit:** `feat: deliverables export, demo data, and deployment`

---

## 附录：Commit 规范

```
feat: 新功能
fix: Bug 修复
docs: 文档更新
refactor: 重构
chore: 工具/配置

示例：
feat: add LangGraph multi-agent workflow orchestration
feat: integrate ChromaDB RAG retrieval into agent prompts
docs: add system architecture documentation
```

## 附录：Cursor 使用建议

1. **每个 Task 开一个新 Cursor Chat**，附上 Task 描述 + 相关架构文档
2. **Phase 1-2 先跑通单 Skill**，确认 LLM 集成无误再进 Phase 4
3. **RAG 文档质量 > 数量**：5 个高质量文档胜过 50 个泛泛内容
4. **LangGraph 调试**：先用 mock LLM 验证 Graph 流转，再接入真实 API
5. **Portfolio Demo**：预填充 Demo 数据，面试时 30 秒展示完整链路
