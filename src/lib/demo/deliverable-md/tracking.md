# 埋点方案：Onboarding Wizard

## 命名规范

遵循 `object_action`：小写 + 下划线；完成态用过去分词；属性承载上下文，不把页面塞进事件名。

## 事件字典

| 事件名 | 触发时机 | 关键属性 |
|--------|----------|----------|
| `onboarding_started` | 进入引导（含恢复） | `source`, `variant`, `is_resume` |
| `onboarding_step_viewed` | 步骤页曝光 | `step_index`, `step_name`, `variant` |
| `onboarding_step_completed` | 点击完成并成功 | `step_index`, `step_name`, `duration_ms` |
| `onboarding_skipped` | 跳过某步 | `step_index`, `step_name`, `reason` |
| `onboarding_completed` | 达成首次成功定义 | `duration_ms`, `template_id`, `steps_skipped` |
| `first_project_created` | 创建首个项目 | `template_id`, `time_since_signup` |
| `invite_sent` | 发送邀请 | `from_onboarding`, `invite_count` |
| `checklist_clicked` | 点击 Dashboard Checklist | `remaining_steps` |

## 公共属性

`user_id`（哈希）, `user_type`, `session_id`, `client`（web/ios/android）, `variant`, `ts`

## KPI 框架

| 层级 | 指标 | 定义 |
|------|------|------|
| North Star（激活） | Activated User | 7 日内创建首个任务 |
| Primary | Onboarding Completion | 触发 `onboarding_completed` |
| Secondary | Step Drop-off | 分步 `viewed → completed/skipped` |
| Guardrail | Onboarding Ticket Rate | 支持工单 / 新用户 |

## 实施说明

- Web：经 GTM dataLayer 上报，再转发分析平台  
- 发布前用 DebugView 校验全漏斗  
- 事件变更走 Tracking Plan 评审，禁止临时加未文档化事件  
- 每季度做一次命名与属性清理

## 验收

- [ ] 对照 / 变体均可打齐主漏斗  
- [ ] 跳过与续跑路径事件可区分  
- [ ] 无 PII 进入事件名或属性明文
