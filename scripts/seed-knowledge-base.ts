import { indexKnowledgeBase } from "../src/rag/indexer";

async function main() {
  console.log("🌱 Seeding knowledge base...");
  const result = await indexKnowledgeBase();
  console.log("✅ Done:", result);
}

main().catch(console.error);
