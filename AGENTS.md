# Product Skills Studio — Agent Guide

## Project Overview

AI-native product workspace with 6 reusable Skills orchestrated by 5 LangGraph Agents.

## Key Paths

- Skills: `skills/` (copied from lego/skills, do not modify at runtime)
- Knowledge Base: `knowledge-base/`
- Agents: `src/agents/`
- Architecture Docs: `docs/architecture/`

## Development Commands

```bash
pnpm install
pnpm db:push
pnpm kb:seed
pnpm dev
```

## Architecture

See `docs/architecture/01-system-architecture.md` for full system design.

## Agent Roles

| Agent | Skills |
|-------|--------|
| Business Analyst | brainstorming |
| Product Manager | write-a-prd, writing-plans |
| QA Reviewer | requirement-review |
| Data Analyst | ab-test-setup, analytics-tracking |
| Coordinator | workflow orchestration |

## When Making Changes

1. Follow existing patterns in `src/`
2. Update architecture docs if changing system design
3. Run `pnpm db:push` after schema changes
4. Re-index KB with `pnpm kb:seed` after adding knowledge docs
