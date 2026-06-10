# 7. MVP 实现路线图

## 7.1 阶段划分

```mermaid
gantt
    title Product Skills Studio MVP Roadmap
    dateFormat YYYY-MM-DD
    section Phase 1: Foundation
    项目脚手架 & DB           :p1a, 2026-06-08, 1d
    Skill Registry & Loader     :p1b, after p1a, 1d
    基础 UI Layout              :p1c, after p1b, 1d
    section Phase 2: Single Skill
    LLM Client 集成             :p2a, after p1c, 1d
    单 Skill 执行 API           :p2b, after p2a, 1d
    Skills 页面 & 输出展示       :p2c, after p2b, 1d
    section Phase 3: RAG
    知识库 Markdown 种子         :p3a, after p2c, 1d
    ChromaDB 索引 & 检索         :p3b, after p3a, 1d
    Knowledge Base 页面          :p3c, after p3b, 1d
    section Phase 4: Multi-Agent
    LangGraph State & Nodes      :p4a, after p3c, 2d
    全流程 Workflow              :p4b, after p4a, 1d
    SSE 实时进度                 :p4c, after p4b, 1d
    section Phase 5: Polish
    Workflow Builder UI          :p5a, after p4c, 1d
    Deliverables 导出            :p5b, after p5a, 1d
    Dashboard & Demo Data        :p5c, after p5b, 1d
```

**总工期：约 12-14 天（单人 + Cursor）**

## 7.2 Phase 1: Foundation（Day 1-3）

### 目标
可运行的 Next.js 项目 + 数据库 + Skill 加载 + 基础 Layout。

### 交付物
- [x] 项目初始化（Next.js + Tailwind + shadcn/ui）
- [x] Prisma Schema + SQLite
- [x] Skill Registry（6 个 Skill 元数据）
- [x] Skill Loader（读取 skills/ 目录）
- [x] App Layout（Sidebar + Header）
- [x] Dashboard 静态页

### 验收标准
- `pnpm dev` 启动无报错
- Dashboard 展示 6 个 Skill 卡片
- `/api/skills` 返回 Skill 列表

---

## 7.3 Phase 2: Single Skill Execution（Day 4-6）

### 目标
用户可以运行单个 Skill 并获得 AI 生成的交付物。

### 交付物
- [ ] LLM Client（Claude/OpenAI 可切换）
- [ ] 单 Agent 执行器（非 LangGraph，先用简单 chain）
- [ ] POST `/api/skills/[slug]/run`
- [ ] Skills 执行页面（输入 + 输出）
- [ ] Deliverable 持久化

### 验收标准
- 输入 Idea → 运行 Brainstorming → 获得概念文档
- 输入 PRD 需求 → 运行 Write PRD → 获得 PRD Markdown
- Deliverable 保存到数据库，可在 `/deliverables` 查看

---

## 7.4 Phase 3: RAG Knowledge Base（Day 7-9）

### 目标
Agent 执行时自动检索相关知识增强输出质量。

### 交付物
- [ ] 5 类知识库 Markdown 种子文档
- [ ] ChromaDB 索引脚本
- [ ] Retriever 模块
- [ ] Agent Prompt 注入 RAG 上下文
- [ ] Knowledge Base 页面（文档列表 + 搜索）

### 验收标准
- `pnpm kb:seed` 索引 5+ 文档
- Agent 输出中可观察到 RAG 增强（如 PRD 格式更规范）
- Knowledge 页面可语义搜索并返回相关 chunks

---

## 7.5 Phase 4: Multi-Agent Workflow（Day 10-13）

### 目标
完整的多 Agent 编排，Idea → 6 个交付物全自动生成。

### 交付物
- [ ] LangGraph State 定义
- [ ] 5 个 Agent Node 实现
- [ ] Coordinator 路由逻辑
- [ ] Full Workflow Graph 编译
- [ ] POST `/api/workflows` + `/run`
- [ ] SSE 进度流

### 验收标准
- 输入 Idea → 全流程执行 → 生成 6 个 Deliverables
- Workflow Builder 页面实时展示 Agent 执行状态
- 每步可查看 Agent 输出和 RAG 检索情况

---

## 7.6 Phase 5: Polish & Portfolio（Day 14-16）

### 目标
作品集级别的完成度和 Demo 体验。

### 交付物
- [ ] Workflow Builder 完整 UI
- [ ] Deliverables 导出（Markdown / ZIP）
- [ ] Dashboard Recent Runs
- [ ] Demo 数据（预填充 1-2 个完整 Workflow）
- [ ] README + 架构文档
- [ ] 部署到 Vercel

### 验收标准
- 5 分钟内可完成一次完整 Demo
- 所有页面无 broken state
- README 清晰说明技术亮点
- 线上可访问

## 7.3 MVP 范围边界

### ✅ In Scope

- 6 个 Skill 全部可用
- 单 Skill + 全流程两种模式
- 5 类知识库 RAG
- 5 个 Agent 编排
- SSE 实时进度
- Markdown 交付物导出
- Portfolio 自动模式（非交互）

### ❌ Out of Scope（V2）

- 用户认证 / 多租户
- Requirement Review 交互模式
- Brainstorming 逐步提问
- 文件上传（PRD PDF/DOCX）
- 自定义 Skill 编辑器
- Agent 对话历史
- 生产级 ChromaDB 持久化
- A/B 测试真实运行

## 7.4 风险与缓解

| 风险 | 影响 | 缓解 |
|------|------|------|
| LLM 输出不稳定 | 交付物质量波动 | Structured Output + RAG 约束 |
| LangGraph 学习曲线 | Phase 4 延期 | Phase 2 先用简单 chain，Phase 4 再迁移 |
| ChromaDB 本地兼容性 | 索引失败 | 提供 fallback in-memory store |
| Token 成本 | Demo 费用 | 限制 input 长度 + 使用 Claude Haiku 做非关键步骤 |
| 全流程耗时长 | Demo 体验差 | SSE 进度 + 步骤预览 + 预填充 Demo 数据 |

## 7.5 成功指标（作品集）

| 指标 | 目标 |
|------|------|
| 全流程执行时间 | < 3 分钟 |
| 单 Skill 执行时间 | < 30 秒 |
| 交付物格式完整度 | PRD 包含全部 7 个 section |
| RAG 检索相关性 | Top-3 结果与 query 语义相关 |
| 页面加载 | < 2 秒 |
| Demo 完整性 | 5 分钟内完成一次完整演示 |
