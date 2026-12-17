# PrepForge — Next-Generation MNC Placement Preparation & Coding Platform

PrepForge is a mobile-first, full-stack placement preparation, coding practice, and mock assessment platform built as a modular monorepo.

## Architecture Overview

- **`apps/web`** — Next.js (App Router, TypeScript strict, Tailwind CSS, TanStack Query, Zustand, Zod)
- **`apps/api`** — NestJS Modular Monolith (`/api/v1`, Swagger `/api/docs`, Prisma ORM, PostgreSQL, Redis, BullMQ)
- **`apps/ai-service`** — Python FastAPI + Pydantic AI & semantic search microservice (non-blocking provider abstraction)
- **`packages/shared`** — Shared Zod schemas, API DTO types, error codes, and domain enums
- **`infra/docker`** — Local development Docker Compose stack (PostgreSQL, Redis, Judge0 CE)

## Prerequisites

- **Node.js** `>= 22.0.0`
- **pnpm** `>= 9.0.0`
- **Python** `>= 3.12` (for `apps/ai-service`)
- **Docker Desktop** (or managed PostgreSQL 16+ & Redis 7+ instances)

## Quick Start

1. **Copy environment template:**
   ```bash
   cp .env.example .env
   ```

2. **Start infrastructure (PostgreSQL & Redis):**
   ```bash
   docker compose -f infra/docker/docker-compose.dev.yml up -d postgres redis
   ```

3. **Install workspace dependencies:**
   ```bash
   pnpm install
   ```

4. **Generate Prisma client & run initial migrations:**
   ```bash
   pnpm db:generate
   pnpm db:migrate
   ```

5. **Start development servers:**
   ```bash
   # Terminal 1: API (http://localhost:4000, Swagger: http://localhost:4000/api/docs)
   pnpm dev:api

   # Terminal 2: Web (http://localhost:3000)
   pnpm dev:web

   # Terminal 3: Python AI Service (http://localhost:8000/docs)
   cd apps/ai-service && python -m uvicorn app.main:app --reload --port 8000
   ```

## Scripts

- `pnpm build` — Build shared package, API, and Web frontend
- `pnpm typecheck` — Run strict TypeScript typechecking across all JS/TS packages
- `pnpm lint` — Lint all JS/TS packages
- `pnpm test` — Run unit & integration test suites
- `pnpm db:generate` — Generate Prisma Client
- `pnpm db:migrate` — Apply database migrations

## Documentation

- [Development Progress](DEVELOPMENT_PROGRESS.md)
- [Technical Decisions](TECHNICAL_DECISIONS.md)
- [Security Checklist](SECURITY_CHECKLIST.md)
- [Testing Report](TESTING_REPORT.md)
