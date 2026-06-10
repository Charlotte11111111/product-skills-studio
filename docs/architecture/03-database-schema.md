# 3. 数据库 Schema

## 3.1 ER 图

```mermaid
erDiagram
    WorkflowRun ||--o{ WorkflowStep : contains
    WorkflowRun ||--o{ Deliverable : produces
    WorkflowStep ||--o| Deliverable : generates
    KnowledgeDocument ||--o{ KnowledgeChunk : split_into

    WorkflowRun {
        string id PK
        string title
        string mode
        string status
        text input
        json context
        datetime createdAt
        datetime updatedAt
        datetime completedAt
    }

    WorkflowStep {
        string id PK
        string workflowRunId FK
        string skillSlug
        string agentRole
        int stepOrder
        string status
        text input
        text output
        json metadata
        datetime startedAt
        datetime completedAt
    }

    Deliverable {
        string id PK
        string workflowRunId FK
        string workflowStepId FK
        string type
        string title
        text content
        json metadata
        datetime createdAt
    }

    KnowledgeDocument {
        string id PK
        string filename
        string category
        string filepath
        int chunkCount
        datetime indexedAt
    }

    KnowledgeChunk {
        string id PK
        string documentId FK
        string chromaId
        int chunkIndex
        text preview
    }
```

## 3.2 Prisma Schema

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

// ─── Workflow ─────────────────────────────────────────

model WorkflowRun {
  id          String   @id @default(cuid())
  title       String
  mode        String   // "single" | "full"
  status      String   @default("pending")
  // pending | running | completed | failed | cancelled
  input       String   // 用户原始输入（Idea 或 PRD 等）
  context     String   @default("{}") // JSON: 累积上下文
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  completedAt DateTime?

  steps        WorkflowStep[]
  deliverables Deliverable[]
}

model WorkflowStep {
  id            String   @id @default(cuid())
  workflowRunId String
  skillSlug     String   // e.g. "brainstorming", "write-a-prd"
  agentRole     String   // coordinator | business_analyst | product_manager | qa_reviewer | data_analyst
  stepOrder     Int
  status        String   @default("pending")
  input         String   @default("")
  output        String   @default("")
  metadata      String   @default("{}") // JSON: tokens, rag_chunks, duration_ms
  startedAt     DateTime?
  completedAt   DateTime?
  errorMessage  String?

  workflowRun  WorkflowRun   @relation(fields: [workflowRunId], references: [id], onDelete: Cascade)
  deliverables Deliverable[]

  @@index([workflowRunId])
  @@index([skillSlug])
}

model Deliverable {
  id             String   @id @default(cuid())
  workflowRunId  String
  workflowStepId String?
  type           String   // prd | review_report | execution_plan | ab_test_plan | tracking_plan | concept_doc
  title          String
  content        String   // Markdown 正文
  metadata       String   @default("{}")
  createdAt      DateTime @default(now())

  workflowRun  WorkflowRun   @relation(fields: [workflowRunId], references: [id], onDelete: Cascade)
  workflowStep WorkflowStep? @relation(fields: [workflowStepId], references: [id])

  @@index([workflowRunId])
  @@index([type])
}

// ─── Knowledge Base ───────────────────────────────────

model KnowledgeDocument {
  id         String   @id @default(cuid())
  filename   String
  category   String   // prd_templates | requirement_review_checklists | analytics_standards | ab_test_best_practices | case_studies
  filepath   String   @unique
  chunkCount Int      @default(0)
  indexedAt  DateTime?

  chunks KnowledgeChunk[]
}

model KnowledgeChunk {
  id         String @id @default(cuid())
  documentId String
  chromaId   String @unique // ChromaDB 中的 ID
  chunkIndex Int
  preview    String // 前 200 字符预览

  document KnowledgeDocument @relation(fields: [documentId], references: [id], onDelete: Cascade)

  @@index([documentId])
}
```

## 3.3 枚举值参考

### WorkflowRun.mode

| 值 | 说明 |
|----|------|
| `single` | Mode 1：单 Skill 执行 |
| `full` | Mode 2：全流程工作流 |

### WorkflowRun.status

| 值 | 说明 |
|----|------|
| `pending` | 已创建，未启动 |
| `running` | 执行中 |
| `completed` | 全部步骤完成 |
| `failed` | 某步骤失败 |
| `cancelled` | 用户取消 |

### Deliverable.type

| 值 | 来源 Skill | Agent |
|----|-----------|-------|
| `concept_doc` | brainstorming | Business Analyst |
| `prd` | write-a-prd | Product Manager |
| `review_report` | requirement-review | QA Reviewer |
| `execution_plan` | writing-plans | Product Manager |
| `ab_test_plan` | ab-test-setup | Data Analyst |
| `tracking_plan` | analytics-tracking | Data Analyst |

### KnowledgeDocument.category

| 值 | 目录 |
|----|------|
| `prd_templates` | `knowledge-base/prd-templates/` |
| `requirement_review_checklists` | `knowledge-base/requirement-review-checklists/` |
| `analytics_standards` | `knowledge-base/analytics-standards/` |
| `ab_test_best_practices` | `knowledge-base/ab-test-best-practices/` |
| `case_studies` | `knowledge-base/case-studies/` |

## 3.4 Context JSON 结构

WorkflowRun.context 在步骤间累积传递：

```json
{
  "idea": "用户原始想法",
  "conceptDoc": "Business Analyst 输出",
  "prd": "Product Manager PRD 输出",
  "reviewReport": "QA Reviewer 输出",
  "executionPlan": "Writing Plans 输出",
  "abTestPlan": "AB Test 输出",
  "trackingPlan": "Analytics 输出",
  "metadata": {
    "productName": "推断的产品名",
    "targetUser": "目标用户",
    "keyMetrics": ["metric1", "metric2"]
  }
}
```

## 3.5 索引策略

- `WorkflowRun`: 按 `createdAt DESC` 查 Recent Runs
- `WorkflowStep`: 按 `workflowRunId + stepOrder` 查步骤链
- `Deliverable`: 按 `type` 过滤 Deliverables 页
- ChromaDB: 向量索引独立于 Prisma，通过 `KnowledgeChunk.chromaId` 关联
