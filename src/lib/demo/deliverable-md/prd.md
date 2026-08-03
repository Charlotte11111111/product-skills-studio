# PRD：引导式 Onboarding Wizard

## Problem Statement

新注册的团队管理员在首次登录后，面对空白工作区与过多功能入口，无法快速完成「创建可用工作区」这一首次成功体验，导致 Setup 完成率仅 32%，Day-7 留存 22%。

## Solution

提供分步 Onboarding Wizard：根据用例预置项目模板，引导邀请成员，并在 Dashboard 展示可追踪的进度 Checklist，让用户在约 10 分钟内到达「已创建首个任务」。

## User Stories

1. As a new team admin, I want to select my team's use case during signup, so that my workspace is pre-configured with relevant templates.
2. As a new user, I want to see a progress checklist on my dashboard, so that I know exactly what steps remain to get started.
3. As a new team admin, I want to invite teammates during onboarding, so that my team can collaborate from day one.
4. As a new user, I want to skip any onboarding step, so that I am not blocked if I am not ready.
5. As a returning new user, I want to resume incomplete onboarding from the checklist, so that I do not restart from zero.
6. As a invited member (non-admin), I want a simplified welcome state, so that I am not forced through admin-only setup.
7. As a product analyst, I want step-level funnel events, so that we can diagnose drop-offs.
8. As support, I want fewer “getting started” tickets, so that we can focus on higher-value issues.

## Implementation Decisions

### 模块

- **Onboarding Wizard State Machine**：步骤状态（pending / completed / skipped）
- **Template Service**：按 use case 生成预置项目与示例任务
- **Invite Flow**：复用现有邮件邀请，增加 onboarding 来源标记
- **Dashboard Checklist**：持久化进度，与 Wizard 状态同源

### 接口与数据（概念层）

- `POST /onboarding/session`：创建或恢复引导会话
- `PATCH /onboarding/steps/{step}`：完成 / 跳过
- `GET /onboarding/status`：Checklist 渲染数据
- 事件：见 Analytics Tracking 交付物

### 交互要点

- 每步主 CTA 唯一；次要操作为「跳过」
- 空状态、加载态、邀请失败需有明确反馈
- 移动端保留核心 4 步，模板选择改为单列

## Testing Decisions

- 外部行为测试：完成全流程、中途退出再进入、全部跳过、邀请失败重试
- 不测实现细节（内部 state 字段名）
- 回归：现有 Project 创建、成员权限、邮件邀请

## Out of Scope

- 视频教程、产品 Tour、AI 推荐、数据迁移、复杂权限配置

## Further Notes

- 建议与激活邮件序列联动（未完成 Checklist 的 Day1/Day3 触达）
- 上线策略：先 50/50 实验，再全量
