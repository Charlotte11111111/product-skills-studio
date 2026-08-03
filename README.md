# Product Skills Studio

作品集 Demo：将产品方法论拆成可编排的 Skills，在浏览器本地完成「选 Skill → 逐步运行 → 沉淀交付物」。

> 纯前端演示，数据写入 `localStorage`，**无需后端 / 数据库 / API Key**，可直接部署到 Vercel。

## 亮点

| 能力 | 说明 |
|------|------|
| Skill 编排 | 自由搭配 6 个 Product Skill，支持拖拽排序 |
| 工作流演示 | 示例「SaaS Onboarding」含完整 6 份交付物 |
| 知识库 | 7 篇完整 Markdown（PRD / 评审 / 实验 / 埋点等） |
| 本地持久化 | 工作流与交付物保存在浏览器，可下载 `.md` |

## 快速开始

```bash
pnpm install
pnpm dev
```

访问 http://localhost:3000

## 部署到 Vercel

1. Import 本项目（若在 monorepo，Root Directory 设为 `product-skills-studio`）
2. Framework Preset: **Next.js**
3. Install: `pnpm install` · Build: `pnpm build`
4. 无需配置 `DATABASE_URL` / `ANTHROPIC_API_KEY`

## 核心 Skills

1. Brainstorming — 想法 → 产品概念  
2. Write a PRD — 引导式 PRD  
3. Requirement Review — 四角色评审  
4. Writing Plans — 执行计划  
5. AB Test Setup — 实验设计  
6. Analytics Tracking — 埋点方案  

## 技术栈

- Next.js 15（App Router）
- React 19 + Tailwind CSS + shadcn/ui 风格组件
- 浏览器 `localStorage` Demo Store
