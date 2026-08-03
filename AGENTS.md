# Product Skills Studio — Agent Guide

## Project Overview

Frontend-only portfolio demo: Skill orchestration UI with localStorage persistence.
No Prisma / LangChain / ChromaDB runtime dependency.

## Key Paths

- Skills catalog (static markdown): `skills/`
- Knowledge markdown source: `knowledge-base/`
- Demo store (browser): `src/lib/demo/`
- UI: `src/app/`, `src/components/`

## Development Commands

```bash
pnpm install
pnpm dev
pnpm build
```

## Deploy (Vercel)

Root Directory: `product-skills-studio` (if inside a monorepo) or this repo root.
Framework: Next.js. No server env secrets required for the demo.
