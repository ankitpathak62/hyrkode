# Technical Decisions (ADR Log)

## ADR-001: Working Brand Identity — PrepForge
- **Status:** Accepted (Phase 2)
- **Context:** The platform needs an original, non-derivative identity separate from LeetCode, GeeksforGeeks, HackerRank, CodeChef, and InterviewBit.
- **Decision:** Use **PrepForge** (`@prepforge/*` workspace packages) as the product identity.

## ADR-002: Modular Monolith + Isolated Workers
- **Status:** Accepted (Phase 1)
- **Context:** Platform requires rapid, reliable iteration with clean boundaries for future extraction at high scale.
- **Decision:** NestJS modular monolith (`apps/api`) with 18 bounded modules, BullMQ async queues on Redis, isolated Judge0 execution workers, and a separate Python FastAPI service (`apps/ai-service`) so AI workloads never block the main API.

## ADR-003: PostgreSQL + Prisma ORM
- **Status:** Accepted (Phase 1)
- **Context:** Schema spans 43 relational tables across auth, content, exams, coding submissions, gamification ledgers, and billing.
- **Decision:** Use Prisma ORM with strict migrations for schema governance and transactional integrity, using parameterized raw SQL (`$queryRaw`) where PostgreSQL `tsvector`/`pg_trgm` full-text search or analytical queries require it.

## ADR-004: pnpm Workspaces Monorepo
- **Status:** Accepted (Phase 2)
- **Context:** Frontend (`apps/web`), Backend (`apps/api`), and shared validation/DTO contracts (`packages/shared`) require strict TypeScript type sharing.
- **Decision:** Use pnpm workspaces with `strict: true` and `noUncheckedIndexedAccess: true` in `tsconfig.base.json`.

## ADR-005: Self-Hosted Variable Fonts (`@fontsource-variable/*`)
- **Status:** Accepted (Phase 2)
- **Context:** `next/font/google` requires outbound access to `fonts.googleapis.com` during production builds, failing in offline or sandboxed CI environments.
- **Decision:** Bundle `@fontsource-variable/inter`, `@fontsource-variable/plus-jakarta-sans`, and `@fontsource-variable/jetbrains-mono` directly in `apps/web` for deterministic offline builds and zero external font requests at runtime.

## ADR-006: Multi-Company & Multi-Topic Tagging Without Question Duplication
- **Status:** Accepted (Phase 9)
- **Context:** One placement question frequently appears in multiple companies (e.g., Google, Amazon, Microsoft, Adobe) and spans multiple subtopics. Copying question rows across companies causes duplicate edits, fragmented metrics, and broken editorial URLs.
- **Decision:** Store each question once in `questions` (`0010_admin_panel_cms`), link N:M associations via `question_companies` and `question_topics` join tables, and transactionally synchronize `Question.companySlugs` and primary `Question.topicId` so public Practice and Company endpoints immediately reflect shared questions while preserving single-source truth.

## ADR-007: Development-Only Password-Free Admin Access (`ADMIN_AUTH_ENABLED`)
- **Status:** Accepted (Phase 9)
- **Context:** Rapid Admin CMS development benefits from direct `/admin` access locally without requiring student login redirects or temporary auth scaffolding, while production MUST never expose unauthenticated admin mutation routes.
- **Decision:** Introduce `ADMIN_AUTH_ENABLED` gated by `NODE_ENV`. `env.schema.ts` throws on boot if `NODE_ENV === 'production'` and `ADMIN_AUTH_ENABLED !== 'true'`, and `AdminAccessGuard` rejects non-development bypass attempts with `ForbiddenException`. Existing JWT + `ADMIN` role verification stays active and untouched for production activation.
