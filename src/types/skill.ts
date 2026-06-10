export type AgentRole =
  | "coordinator"
  | "business_analyst"
  | "product_manager"
  | "qa_reviewer"
  | "data_analyst";

export type SkillInputType = "idea" | "concept" | "prd" | "plan";
export type SkillOutputType =
  | "concept_doc"
  | "prd"
  | "review_report"
  | "execution_plan"
  | "ab_test_plan"
  | "tracking_plan";

export interface SkillDefinition {
  slug: string;
  name: string;
  description: string;
  agent: AgentRole;
  inputType: SkillInputType;
  outputType: SkillOutputType;
  icon: string;
  skillPath: string;
  ragCategories: string[];
}

export interface SkillListResponse {
  skills: SkillDefinition[];
}
