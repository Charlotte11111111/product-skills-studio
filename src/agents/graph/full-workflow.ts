import { END, START, StateGraph } from "@langchain/langgraph";
import { WorkflowState } from "./state";
import {
  coordinatorNode,
  routeAfterCoordinator,
  routeAfterSpecialist,
} from "../nodes/coordinator";
import {
  businessAnalystNode,
  dataAnalystAbNode,
  dataAnalystTrackingNode,
  exportDeliverablesNode,
  handleErrorNode,
  productManagerPlanNode,
  productManagerPrdNode,
  qaReviewerNode,
} from "../nodes/specialists";

export function buildWorkflowGraph() {
  const graph = new StateGraph(WorkflowState)
    .addNode("coordinator", coordinatorNode)
    .addNode("business_analyst", businessAnalystNode)
    .addNode("product_manager_prd", productManagerPrdNode)
    .addNode("product_manager_plan", productManagerPlanNode)
    .addNode("qa_reviewer", qaReviewerNode)
    .addNode("data_analyst_ab", dataAnalystAbNode)
    .addNode("data_analyst_tracking", dataAnalystTrackingNode)
    .addNode("export", exportDeliverablesNode)
    .addNode("handle_error", handleErrorNode)
    .addEdge(START, "coordinator")
    .addConditionalEdges("coordinator", routeAfterCoordinator)
    .addConditionalEdges("business_analyst", routeAfterSpecialist)
    .addConditionalEdges("product_manager_prd", routeAfterSpecialist)
    .addConditionalEdges("product_manager_plan", routeAfterSpecialist)
    .addConditionalEdges("qa_reviewer", routeAfterSpecialist)
    .addConditionalEdges("data_analyst_ab", routeAfterSpecialist)
    .addConditionalEdges("data_analyst_tracking", routeAfterSpecialist)
    .addEdge("export", END)
    .addEdge("handle_error", END);

  return graph.compile();
}
