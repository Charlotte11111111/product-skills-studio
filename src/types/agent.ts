import type { AgentRole } from "./skill";

export interface AgentConfig {
  role: AgentRole;
  displayName: string;
  description: string;
  color: string;
  icon: string;
}

export const AGENT_CONFIGS: Record<AgentRole, AgentConfig> = {
  coordinator: {
    role: "coordinator",
    displayName: "协调器",
    description: "工作流编排与上下文传递",
    color: "hsl(262, 83%, 58%)",
    icon: "🎯",
  },
  business_analyst: {
    role: "business_analyst",
    displayName: "业务分析师",
    description: "问题发现、用户分析、机会评估",
    color: "hsl(199, 89%, 48%)",
    icon: "💡",
  },
  product_manager: {
    role: "product_manager",
    displayName: "产品经理",
    description: "PRD 撰写、方案设计、执行计划",
    color: "hsl(142, 71%, 45%)",
    icon: "📄",
  },
  qa_reviewer: {
    role: "qa_reviewer",
    displayName: "质量评审",
    description: "需求评审、风险识别、边界条件",
    color: "hsl(38, 92%, 50%)",
    icon: "🔍",
  },
  data_analyst: {
    role: "data_analyst",
    displayName: "数据分析师",
    description: "埋点方案、指标框架、实验设计",
    color: "hsl(330, 81%, 60%)",
    icon: "📊",
  },
};
