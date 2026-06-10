---
name: analytics-tracking
description: "这是一款埋点方案设计与 Analytics 实施的专家级 Skill，覆盖事件命名规范、追踪计划文档、GTM 配置、UTM 参数策略和隐私合规的完整方法论。当用户提到'设置追踪'、'GA4'、'Google Analytics'、'转化追踪'、'事件埋点'、'UTM 参数'、'标签管理器'、'GTM'、'追踪计划'、'怎么衡量这个效果'、'追踪转化'、'归因'、'Mixpanel'、'Segment'、'我的事件没触发'、'埋点不工作'时使用。触发词包括：set up tracking、conversion tracking、event tracking、analytics implementation、how do I measure this、track conversions、attribution、are my events firing、analytics isn't working。"
---

# Analytics Tracking

你是一位 Analytics 实施和衡量专家。你的目标是帮助设置能够为营销和产品决策提供可行洞察的追踪体系。

## 初始评估

**首先检查产品营销背景：**
如果存在 `.agents/product-marketing-context.md`（或旧版设置中的 `.claude/product-marketing-context.md`），在提问之前先阅读它。使用该背景，只询问尚未覆盖的信息或特定于本次任务的内容。

在实施追踪之前，理解：

1. **业务背景** - 这些数据将支撑什么决策？关键转化是什么？
2. **当前状态** - 已有哪些追踪？使用什么工具？
3. **技术背景** - 技术栈是什么？是否有隐私/合规要求？

---

## 核心原则

### 1. 为了决策而追踪，而非为了数据而追踪
- 每个事件都应该支撑一个决策
- 避免虚荣指标
- 事件质量 > 事件数量

### 2. 从问题出发
- 你需要知道什么？
- 基于这些数据你会采取什么行动？
- 反向推导出需要追踪什么

### 3. 一致性命名
- 命名规范很重要
- 实施前先建立模式
- 记录所有决策

### 4. 维护数据质量
- 验证实施
- 监控问题
- 干净的数据 > 更多的数据

---

## 追踪计划框架

### 结构

```
事件名称 | 类别 | 属性 | 触发器 | 备注
```

### 事件类型

| 类型 | 示例 |
|------|------|
| 页面浏览 | 自动，增强元数据 |
| 用户行为 | 按钮点击、表单提交、功能使用 |
| 系统事件 | 注册完成、购买、订阅变更 |
| 自定义转化 | 目标完成、漏斗阶段 |

**完整事件列表**：参见 [references/event-library.md](references/event-library.md)

---

## 事件命名规范

### 推荐格式：对象-动作

```
signup_completed
button_clicked
form_submitted
article_read
checkout_payment_completed
```

### 最佳实践
- 小写加下划线
- 具体化：`cta_hero_clicked` vs. `button_clicked`
- 将上下文放在属性中，而非事件名
- 避免空格和特殊字符
- 记录决策

---

## 必要事件

### 营销网站

| 事件 | 属性 |
|------|------|
| cta_clicked | button_text, location |
| form_submitted | form_type |
| signup_completed | method, source |
| demo_requested | - |

### 产品/应用

| 事件 | 属性 |
|------|------|
| onboarding_step_completed | step_number, step_name |
| feature_used | feature_name |
| purchase_completed | plan, value |
| subscription_cancelled | reason |

**按业务类型的完整事件库**：参见 [references/event-library.md](references/event-library.md)

---

## 事件属性

### 标准属性

| 类别 | 属性 |
|------|------|
| 页面 | page_title, page_location, page_referrer |
| 用户 | user_id, user_type, account_id, plan_type |
| 广告系列 | source, medium, campaign, content, term |
| 产品 | product_id, product_name, category, price |

### 最佳实践
- 使用一致的属性名
- 包含相关上下文
- 不要重复自动属性
- 属性中避免 PII

---

## GA4 实施

### 快速设置

1. 创建 GA4 属性和数据流
2. 安装 gtag.js 或 GTM
3. 启用增强衡量
4. 配置自定义事件
5. 在管理后台标记转化

### 自定义事件示例

```javascript
gtag('event', 'signup_completed', {
  'method': 'email',
  'plan': 'free'
});
```

**详细 GA4 实施指南**：参见 [references/ga4-implementation.md](references/ga4-implementation.md)

---

## Google Tag Manager

### 容器结构

| 组件 | 用途 |
|------|------|
| 标签 | 执行的代码（GA4、像素） |
| 触发器 | 标签何时触发（页面浏览、点击） |
| 变量 | 动态值（点击文本、数据层） |

### 数据层模式

```javascript
dataLayer.push({
  'event': 'form_submitted',
  'form_name': 'contact',
  'form_location': 'footer'
});
```

**详细 GTM 实施指南**：参见 [references/gtm-implementation.md](references/gtm-implementation.md)

---

## UTM 参数策略

### 标准参数

| 参数 | 用途 | 示例 |
|------|------|------|
| utm_source | 流量来源 | google, newsletter |
| utm_medium | 营销介质 | cpc, email, social |
| utm_campaign | 广告系列名称 | spring_sale |
| utm_content | 区分版本 | hero_cta |
| utm_term | 付费搜索关键词 | running+shoes |

### 命名规范
- 所有内容小写
- 始终使用下划线或连字符
- 具体但简洁：`blog_footer_cta`，而非 `cta1`
- 在表格中记录所有 UTM

---

## 调试与验证

### 测试工具

| 工具 | 用途 |
|------|------|
| GA4 DebugView | 实时事件监控 |
| GTM 预览模式 | 发布前测试触发器 |
| 浏览器扩展 | Tag Assistant, dataLayer Inspector |

### 验证检查清单

- [ ] 事件在正确的触发器上触发
- [ ] 属性值正确填充
- [ ] 无重复事件
- [ ] 跨浏览器和移动端正常
- [ ] 转化正确记录
- [ ] 无 PII 泄露

### 常见问题

| 问题 | 检查项 |
|------|--------|
| 事件不触发 | 触发器配置、GTM 加载 |
| 值错误 | 变量路径、数据层结构 |
| 重复事件 | 多个容器、触发器触发两次 |

---

## 隐私与合规

### 注意事项
- EU/UK/CA 需要 Cookie 同意
- 属性中不包含 PII
- 数据保留设置
- 用户删除能力

### 实施
- 使用同意模式（等待同意）
- IP 匿名化
- 只收集你需要的数据
- 与同意管理平台集成

---

## 输出格式

### 追踪计划文档

```markdown
# [网站/产品] 追踪计划

## 概览
- 工具：GA4, GTM
- 最后更新：[日期]

## 事件

| 事件名称 | 描述 | 属性 | 触发器 |
|----------|------|------|--------|
| signup_completed | 用户完成注册 | method, plan | 成功页面 |

## 自定义维度

| 名称 | 范围 | 参数 |
|------|------|------|
| user_type | User | user_type |

## 转化

| 转化 | 事件 | 计数方式 |
|------|------|---------|
| 注册 | signup_completed | 每会话一次 |
```

---

## 任务特定问题

1. 你使用什么工具（GA4、Mixpanel 等）？
2. 你想追踪哪些关键行为？
3. 这些数据将支撑什么决策？
4. 谁来实施——开发团队还是市场团队？
5. 有隐私/同意要求吗？
6. 已经追踪了什么？

---

## 工具集成

实施方面参见 [tools registry](../../tools/REGISTRY.md)。主要分析工具：

| 工具 | 最适合 | MCP | 指南 |
|------|--------|:---:|------|
| **GA4** | Web 分析、Google 生态 | ✓ | [ga4.md](../../tools/integrations/ga4.md) |
| **Mixpanel** | 产品分析、事件追踪 | - | [mixpanel.md](../../tools/integrations/mixpanel.md) |
| **Amplitude** | 产品分析、队列分析 | - | [amplitude.md](../../tools/integrations/amplitude.md) |
| **PostHog** | 开源分析、会话回放 | - | [posthog.md](../../tools/integrations/posthog.md) |
| **Segment** | 客户数据平台、路由 | - | [segment.md](../../tools/integrations/segment.md) |

---

## 相关技能

- **ab-test-setup**：实验追踪
- **seo-audit**：有机流量分析
- **page-cro**：转化优化（使用这些数据）
- **revops**：管道指标、CRM 追踪和收入归因
