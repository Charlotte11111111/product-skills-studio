# 4. LangGraph 工作流设计

## 4.1 State 定义

```typescript
// src/agents/graph/state.ts

import { Annotation } from "@langchain/langgraph";

export const WorkflowState = Annotation.Root({
  // ── 输入 ──
  workflowRunId: Annotation<string>,
  mode: Annotation<"single" | "full">,
  skillSlug: Annotation<string | null>,       // single mode 时使用
  userInput: Annotation<string>,

  // ── 累积上下文（步骤间传递）──
  context: Annotation<Record<string, string>>({
    reducer: (prev, next) => ({ ...prev, ...next }),
    default: () => ({}),
  }),

  // ── 当前步骤 ──
  currentStep: Annotation<number>({ default: () => 0 }),
  currentAgent: Annotation<string | null>({ default: () => null }),
  currentSkill: Annotation<string | null>({ default: () => null }),

  // ── RAG ──
  ragContext: Annotation<string>({ default: () => "" }),

  // ── 输出 ──
  deliverables: Annotation<Array<{
    type: string;
    title: string;
    content: string;
  }>>({
    reducer: (prev, next) => [...prev, ...next],
    default: () => [],
  }),

  // ── 控制 ──
  status: Annotation<"running" | "completed" | "failed">({
    default: () => "running",
  }),
  error: Annotation<string | null>({ default: () => null }),

  // ── 事件（SSE 推送）──
  events: Annotation<Array<{
    type: string;
    agent: string;
    message: string;
    timestamp: number;
  }>>({
    reducer: (prev, next) => [...prev, ...next],
    default: () => [],
  }),
});
```

## 4.2 全流程 StateGraph

```mermaid
stateDiagram-v2
    [*] --> coordinator_init

    coordinator_init --> business_analyst: full workflow
    coordinator_init --> route_single: single mode

    route_single --> business_analyst: skill=brainstorming
    route_single --> product_manager_prd: skill=write-a-prd
    route_single --> qa_reviewer: skill=requirement-review
    route_single --> product_manager_plan: skill=writing-plans
    route_single --> data_analyst_ab: skill=ab-test-setup
    route_single --> data_analyst_tracking: skill=analytics-tracking

    business_analyst --> coordinator_next
    product_manager_prd --> coordinator_next
    qa_reviewer --> coordinator_next
    product_manager_plan --> coordinator_next
    data_analyst_ab --> coordinator_next
    data_analyst_tracking --> coordinator_next

    coordinator_next --> business_analyst: step=0 done, next=brainstorming
    coordinator_next --> product_manager_prd: step=1 done, next=prd
    coordinator_next --> qa_reviewer: step=2 done, next=review
    coordinator_next --> product_manager_plan: step=3 done, next=plan
    coordinator_next --> data_analyst_ab: step=4 done, next=ab
    coordinator_next --> data_analyst_tracking: step=5 done, next=tracking
    coordinator_next --> export_deliverables: all steps done

    export_deliverables --> [*]
```

## 4.3 节点实现

### Coordinator Node

```typescript
// 职责：路由 + 上下文组装 + 步骤状态更新

async function coordinatorNode(state: WorkflowState) {
  const FULL_WORKFLOW_STEPS = [
    { skill: "brainstorming",       agent: "business_analyst",  key: "conceptDoc" },
    { skill: "write-a-prd",         agent: "product_manager",   key: "prd" },
    { skill: "requirement-review",  agent: "qa_reviewer",       key: "reviewReport" },
    { skill: "writing-plans",       agent: "product_manager",   key: "executionPlan" },
    { skill: "ab-test-setup",       agent: "data_analyst",      key: "abTestPlan" },
    { skill: "analytics-tracking",  agent: "data_analyst",      key: "trackingPlan" },
  ];

  if (state.mode === "single") {
    return { currentAgent: mapSkillToAgent(state.skillSlug) };
  }

  const nextStep = state.currentStep;
  if (nextStep >= FULL_WORKFLOW_STEPS.length) {
    return { status: "completed" };
  }

  const step = FULL_WORKFLOW_STEPS[nextStep];
  return {
    currentAgent: step.agent,
    currentSkill: step.skill,
    events: [{ type: "step_start", agent: step.agent, message: `开始 ${step.skill}`, timestamp: Date.now() }],
  };
}
```

### Specialist Agent Node（通用模式）

每个 Specialist Agent 遵循相同模式，差异在 Prompt 和输出 Schema：

```typescript
async function specialistNode(
  state: WorkflowState,
  config: { agentRole: string; skillSlug: string; outputKey: string; outputType: string }
) {
  // 1. 加载 Skill Prompt
  const skillPrompt = await loadSkill(config.skillSlug);

  // 2. RAG 检索
  const ragResults = await retrieveKnowledge({
    query: buildQuery(state),
    categories: mapSkillToCategories(config.skillSlug),
    topK: 5,
  });

  // 3. 组装 Agent Prompt
  const systemPrompt = buildAgentPrompt({
    role: config.agentRole,
    skill: skillPrompt,
    ragContext: ragResults,
    previousContext: state.context,
  });

  // 4. 调用 LLM
  const result = await llm.invoke([
    { role: "system", content: systemPrompt },
    { role: "user", content: buildUserMessage(state) },
  ]);

  // 5. 保存 Deliverable
  const deliverable = {
    type: config.outputType,
    title: extractTitle(result.content),
    content: result.content,
  };

  return {
    context: { [config.outputKey]: result.content },
    deliverables: [deliverable],
    currentStep: state.currentStep + 1,
    events: [{
      type: "step_complete",
      agent: config.agentRole,
      message: `${config.skillSlug} 完成`,
      timestamp: Date.now(),
    }],
  };
}
```

## 4.4 Agent Prompt 差异化设计

> **关键：不是同一个 Prompt 换名字，而是每个 Agent 有不同的思维方式和输出结构。**

### Business Analyst Agent

```
角色：资深商业分析师
思维框架：Jobs-to-be-Done + Opportunity Assessment
输出结构：
  - 问题陈述
  - 目标用户画像
  - 竞品概览
  - 机会评估（TAM/SAM/SOM 估算）
  - 3 个产品概念方案 + 推荐
约束：不做技术方案，聚焦「做什么」和「为什么」
```

### Product Manager Agent

```
角色：高级产品经理
思维框架：PRD 标准模板 + User Story Mapping
输出结构（PRD 模式）：
  - Problem Statement
  - Solution
  - User Stories（详尽）
  - Implementation Decisions
  - Testing Decisions
  - Out of Scope
输出结构（Plan 模式）：
  - 极细颗粒度任务列表
  - 每个任务含文件路径、代码、测试命令
约束：User Stories 必须覆盖所有功能点
```

### QA Reviewer Agent

```
角色：需求评审主持人（四角色合一）
思维框架：PRD 健康度扫描 + 角色模拟评审
输出结构：
  - 健康度仪表盘（9 维度评分）
  - 四角色质疑清单（Tech/UX/QA/Business）
  - 问题清单表格
  - 必须补充项 + 建议优化项
  - 评审通过建议（🟢/🟡/🔴）
约束：每个质疑必须指向具体场景，不说空话
特殊：Portfolio 模式下自动完成评审（非交互式），
      保留 requirement-review Skill 的完整方法论
```

### Data Analyst Agent

```
角色：数据分析师 + 增长实验专家
思维框架（Tracking 模式）：
  - 事件命名规范（object_action）
  - 追踪计划表格
  - KPI 框架
  - 实施建议（GA4/GTM）
思维框架（AB Test 模式）：
  - 假设框架（因为...我们认为...将导致...）
  - 样本量计算
  - 主要/次要/护栏指标
  - 变体设计 + 上线检查清单
约束：每个事件必须关联一个决策
```

## 4.5 条件路由

```typescript
function routeAfterCoordinator(state: WorkflowState): string {
  if (state.status === "completed") return "export";
  if (state.error) return "handle_error";

  const agentMap: Record<string, string> = {
    business_analyst: "business_analyst",
    product_manager: "product_manager",
    qa_reviewer: "qa_reviewer",
    data_analyst: "data_analyst",
  };

  return agentMap[state.currentAgent!] ?? "handle_error";
}

function routeAfterSpecialist(state: WorkflowState): string {
  if (state.mode === "single") return "export";
  return "coordinator"; // 回到 Coordinator 调度下一步
}
```

## 4.6 Graph 编译

```typescript
// src/agents/graph/full-workflow.ts

import { StateGraph, END } from "@langchain/langgraph";
import { WorkflowState } from "./state";

export function buildFullWorkflowGraph() {
  const graph = new StateGraph(WorkflowState)
    // Nodes
    .addNode("coordinator", coordinatorNode)
    .addNode("business_analyst", businessAnalystNode)
    .addNode("product_manager", productManagerNode)
    .addNode("qa_reviewer", qaReviewerNode)
    .addNode("data_analyst", dataAnalystNode)
    .addNode("export", exportDeliverablesNode)
    .addNode("handle_error", handleErrorNode)

    // Edges
    .addEdge("__start__", "coordinator")
    .addConditionalEdges("coordinator", routeAfterCoordinator)
    .addConditionalEdges("business_analyst", routeAfterSpecialist)
    .addConditionalEdges("product_manager", routeAfterSpecialist)
    .addConditionalEdges("qa_reviewer", routeAfterSpecialist)
    .addConditionalEdges("data_analyst", routeAfterSpecialist)
    .addEdge("export", END)
    .addEdge("handle_error", END);

  return graph.compile();
}
```

## 4.7 执行与 SSE 集成

```typescript
// src/lib/workflows/runner.ts

export async function runWorkflow(workflowRunId: string) {
  const run = await db.workflowRun.findUnique({ where: { id: workflowRunId } });
  const graph = run.mode === "full"
    ? buildFullWorkflowGraph()
    : buildSingleSkillGraph(run.skillSlug!);

  const stream = graph.stream({
    workflowRunId,
    mode: run.mode,
    skillSlug: run.skillSlug,
    userInput: run.input,
  }, { streamMode: "values" });

  for await (const state of stream) {
    // 持久化步骤输出
    await persistStepOutput(state);
    // 推送 SSE 事件
    emitSSE(workflowRunId, state.events);
  }
}
```

## 4.8 Portfolio 模式 vs 交互模式

| 维度 | Portfolio 模式（默认） | 交互模式（Future） |
|------|----------------------|-------------------|
| Brainstorming | 自动基于输入生成概念 | 逐步提问用户 |
| Requirement Review | 自动四角色评审 | AskUserQuestion 交互 |
| 输出 | 一次性生成全部交付物 | 逐步确认 |
| 适用 | Demo / 面试展示 | 真实 PM 工作流 |

Portfolio 模式下，requirement-review 的 Phase 3 交互被替换为「自动评审模式」：四个角色各提 2 个问题并自行给出建议答案，最终生成完整评审报告。
