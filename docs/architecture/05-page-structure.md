# 5. 页面结构

## 5.1 路由地图

```
/                           Dashboard（首页）
├── /skills                 Skills 目录
│   └── /skills/[slug]      单 Skill 执行
├── /workflows              Workflow 历史
│   ├── /workflows/new      新建 Workflow
│   └── /workflows/[id]     Workflow Builder（核心交互页）
├── /knowledge              知识库管理
└── /deliverables           交付物中心
    └── /deliverables/[id]  交付物详情 & 导出
```

## 5.2 全局 Layout

```
┌─────────────────────────────────────────────────────────┐
│  🧩 Product Skills Studio          [New Workflow ▾]  │
├──────────┬──────────────────────────────────────────────┤
│          │                                              │
│ Dashboard│              Main Content Area               │
│ Skills   │                                              │
│ Workflows│                                              │
│ Knowledge│                                              │
│ Deliverables                                             │
│          │                                              │
│ ──────── │                                              │
│ KB: 12   │                                              │
│ docs     │                                              │
└──────────┴──────────────────────────────────────────────┘
```

**Layout 组件：**
- `AppSidebar` — 左侧导航 + KB 状态指示
- `AppHeader` — 顶栏 + 快捷操作
- `PageContainer` — 内容区 wrapper

## 5.3 页面详细设计

### 5.3.1 Dashboard (`/`)

**目的：** 一屏展示系统能力和最近活动，作品集第一印象。

```
┌─────────────────────────────────────────────────┐
│  Product Skills Studio                          │
│  将产品方法论转化为 AI 工作流                      │
├─────────────────────────────────────────────────┤
│                                                 │
│  ┌─ Quick Start ─────────────────────────────┐  │
│  │  [💡 从 Idea 开始全流程]  [📄 上传 PRD]   │  │
│  └───────────────────────────────────────────┘  │
│                                                 │
│  ┌─ Available Skills (6 cards) ──────────────┐  │
│  │ ┌──────────┐ ┌──────────┐ ┌──────────┐   │  │
│  │ │Brainstorm│ │Write PRD │ │Req Review│   │  │
│  │ │   💡     │ │   📄     │ │   🔍     │   │  │
│  │ └──────────┘ └──────────┘ └──────────┘   │  │
│  │ ┌──────────┐ ┌──────────┐ ┌──────────┐   │  │
│  │ │  Plans   │ │ AB Test  │ │ Tracking │   │  │
│  │ │   📋     │ │   🧪     │ │   📊     │   │  │
│  │ └──────────┘ └──────────┘ └──────────┘   │  │
│  └───────────────────────────────────────────┘  │
│                                                 │
│  ┌─ Recent Runs ──────────┐ ┌─ KB Status ────┐  │
│  │ • SaaS Onboarding  ✅  │ │ 📚 12 docs     │  │
│  │ • Mobile App PRD   🔄  │ │ 🔍 48 chunks   │  │
│  │ • E-commerce AB    ✅  │ │ ✅ Indexed     │  │
│  └────────────────────────┘ └────────────────┘  │
└─────────────────────────────────────────────────┘
```

**组件：**
- `SkillCards` — 6 个 Skill 卡片，点击跳转 `/skills/[slug]`
- `RecentRuns` — 最近 5 条 WorkflowRun
- `KBStatus` — 知识库文档数 / chunk 数 / 索引状态

---

### 5.3.2 Skills 目录 (`/skills`)

**目的：** 展示所有 Skill 的方法论摘要，支持单 Skill 执行。

每个 Skill 卡片展示：
- 名称 + 图标
- 一句话描述
- 负责 Agent
- 输入要求（Idea / PRD / Plan）
- [Run Skill] 按钮

---

### 5.3.3 单 Skill 执行 (`/skills/[slug]`)

```
┌─────────────────────────────────────────────────┐
│  ← Back    Write a PRD                          │
│  Agent: Product Manager                         │
├─────────────────────────────────────────────────┤
│                                                 │
│  Input                                          │
│  ┌─────────────────────────────────────────┐    │
│  │ 描述你想解决的问题...                      │    │
│  │                                         │    │
│  └─────────────────────────────────────────┘    │
│  [▶ Run Skill]                                  │
│                                                 │
│  ── Output ──────────────────────────────────   │
│  ┌─────────────────────────────────────────┐    │
│  │  # PRD: SaaS Onboarding Redesign       │    │
│  │  ## Problem Statement                   │    │
│  │  ...                                    │    │
│  └─────────────────────────────────────────┘    │
│  [Save Deliverable]  [Export Markdown]          │
└─────────────────────────────────────────────────┘
```

---

### 5.3.4 Workflow Builder (`/workflows/[id]`) — 核心页

**目的：** 展示多 Agent 协作全过程，作品集最重要的页面。

```
┌─────────────────────────────────────────────────────────┐
│  Workflow: SaaS Onboarding Tool                    🔄   │
│  Mode: Full Product Workflow                            │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Stepper:                                               │
│  ✅ Brainstorm → ✅ PRD → 🔄 Review → ○ Plan → ○ AB → ○ Track │
│                                                         │
│  ┌─ Agent Panel ──────────┐  ┌─ Output Panel ────────┐  │
│  │                        │  │                       │  │
│  │  🔍 QA Reviewer        │  │  # 需求评审报告        │  │
│  │  Status: Running...    │  │                       │  │
│  │                        │  │  ## 健康度扫描          │  │
│  │  Agent: QA Reviewer    │  │  背景与目标: ████████   │  │
│  │  Skill: req-review     │  │  用户场景:   ██████     │  │
│  │  RAG: 3 docs retrieved │  │  ...                  │  │
│  │  Duration: 12s         │  │                       │  │
│  │                        │  │  [Markdown Preview]   │  │
│  └────────────────────────┘  └───────────────────────┘  │
│                                                         │
│  ┌─ Context Chain ───────────────────────────────────┐    │
│  │  Idea → Concept → PRD → [Review] → ...          │    │
│  └─────────────────────────────────────────────────┘    │
│                                                         │
│  [Export All Deliverables]                              │
└─────────────────────────────────────────────────────────┘
```

**组件：**
- `WorkflowStepper` — 6 步进度条，实时更新
- `AgentStatusCard` — 当前 Agent 状态、RAG 检索数、耗时
- `StepOutputPanel` — Markdown 实时渲染
- `WorkflowInputForm` — 初始输入（仅 pending 状态显示）

**交互：**
- 启动后通过 SSE 实时更新
- 每步完成自动滚动到下一步
- 已完成步骤可点击回看历史输出

---

### 5.3.5 Knowledge Base (`/knowledge`)

```
┌─────────────────────────────────────────────────┐
│  Knowledge Base                                 │
├─────────────────────────────────────────────────┤
│  🔍 [Search knowledge base...        ] [Search]│
│                                                 │
│  Categories:                                    │
│  [All] [PRD Templates] [Review] [Analytics]     │
│  [AB Test] [Case Studies]                       │
│                                                 │
│  ┌─ Documents ──────────────────────────────┐   │
│  │ 📄 standard-prd-template.md    5 chunks  │   │
│  │ 📄 prd-completeness-checklist  3 chunks  │   │
│  │ 📄 event-naming-conventions    4 chunks  │   │
│  │ 📄 experiment-design-guide     6 chunks  │   │
│  │ 📄 saas-onboarding-case.md     8 chunks  │   │
│  └──────────────────────────────────────────┘   │
│                                                 │
│  [Reindex All]                                  │
└─────────────────────────────────────────────────┘
```

**组件：**
- `SearchInterface` — 语义搜索 + 结果预览
- `DocumentList` — 分类过滤 + 索引状态

---

### 5.3.6 Deliverables (`/deliverables`)

```
┌─────────────────────────────────────────────────┐
│  Deliverables                                   │
├─────────────────────────────────────────────────┤
│  Filter: [All] [PRD] [Review] [Plan] [AB] [Track] │
│                                                 │
│  ┌──────────────────────────────────────────┐   │
│  │ 📄 PRD: SaaS Onboarding    2026-06-08    │   │
│  │ 📋 Execution Plan          2026-06-08    │   │
│  │ 🔍 Review Report           2026-06-08    │   │
│  │ 🧪 AB Test Plan            2026-06-08    │   │
│  │ 📊 Tracking Plan           2026-06-08    │   │
│  └──────────────────────────────────────────┘   │
│                                                 │
│  [Export All as ZIP]                            │
└─────────────────────────────────────────────────┘
```

## 5.4 设计系统

| Token | 值 | 用途 |
|-------|-----|------|
| Primary | `hsl(262, 83%, 58%)` | 品牌紫，CTA 按钮 |
| Agent BA | `hsl(199, 89%, 48%)` | Business Analyst 标识 |
| Agent PM | `hsl(142, 71%, 45%)` | Product Manager 标识 |
| Agent QA | `hsl(38, 92%, 50%)` | QA Reviewer 标识 |
| Agent DA | `hsl(330, 81%, 60%)` | Data Analyst 标识 |
| Status Running | `hsl(45, 93%, 47%)` | 进行中 |
| Status Complete | `hsl(142, 71%, 45%)` | 已完成 |
| Status Failed | `hsl(0, 84%, 60%)` | 失败 |

## 5.5 响应式策略

- Desktop（≥1024px）：Sidebar + 双栏 Workflow Builder
- Tablet（768px）：Collapsible Sidebar + 单栏
- Mobile：Bottom Tab Navigation，Workflow Builder 步骤折叠
