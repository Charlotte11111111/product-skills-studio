# Product Skills Studio

AI-native 产品工作空间：将成熟的产品管理方法论转化为可复用的 AI Skills，通过结构化工作流产出专业产品交付物。

## 作品集亮点

| 能力维度 | 实现方式 |
|---------|---------|
| Prompt Engineering | 6 个独立 Skill 提示词 + Agent 系统提示 |
| Workflow Design | 单 Skill 模式 + 全流程模式 |
| Multi-Agent | LangGraph 编排 5 个专业 Agent |
| RAG | ChromaDB + Markdown 知识库 |
| AI Product Thinking | 端到端 Idea → Deliverables 链路 |
| Vibe Coding | Cursor 驱动的快速迭代 |

## 快速开始

```bash
# 1. 安装依赖
pnpm install

# 2. 配置环境变量
cp .env.example .env.local
# 填入 ANTHROPIC_API_KEY 或 OPENAI_API_KEY

# 3. 初始化数据库
pnpm db:push

# 4. 索引知识库
pnpm kb:seed

# 5. 启动开发服务器
pnpm dev
```

访问 http://localhost:3000

## 项目结构

```
product-skills-studio/
├── docs/architecture/     # 完整架构文档（8 篇）
├── skills/                # 复用的 Product Skills（来自 lego/skills）
├── knowledge-base/        # RAG 本地 Markdown 知识库
├── prisma/                # 数据库 Schema
├── src/
│   ├── app/               # Next.js App Router 页面 & API
│   ├── agents/            # LangGraph 多 Agent 工作流
│   ├── rag/               # ChromaDB 检索层
│   ├── components/        # UI 组件
│   └── lib/               # 共享工具
└── scripts/               # 种子数据 & 索引脚本
```

## 核心 Skills

1. **Brainstorming** — 模糊想法 → 结构化产品概念
2. **Write a PRD** — 引导式 PRD 生成
3. **Requirement Review** — 四角色需求评审模拟
4. **Writing Plans** — PRD → 执行计划
5. **AB Test Setup** — 实验设计与样本量计算
6. **Analytics Tracking** — 埋点方案与 KPI 框架

## 文档索引

- [系统架构](docs/architecture/01-system-architecture.md)
- [目录结构](docs/architecture/02-folder-structure.md)
- [数据库 Schema](docs/architecture/03-database-schema.md)
- [LangGraph 工作流](docs/architecture/04-langgraph-workflow.md)
- [页面结构](docs/architecture/05-page-structure.md)
- [API 设计](docs/architecture/06-api-design.md)
- [MVP 路线图](docs/architecture/07-mvp-roadmap.md)
- [开发任务清单](docs/architecture/08-development-tasks.md)

## Tech Stack

- **Frontend**: Next.js 15, Tailwind CSS, shadcn/ui
- **Backend**: Node.js, TypeScript, Next.js API Routes
- **AI**: Anthropic Claude / OpenAI (可切换)
- **Agent**: LangGraph
- **RAG**: ChromaDB + @langchain/community
- **DB**: SQLite (Prisma) — 作品集友好，零配置

## License

MIT
