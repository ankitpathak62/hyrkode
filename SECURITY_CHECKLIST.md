# Security Checklist (OWASP Top 10 & ASVS Tracking)

## Phase 2: Foundation Controls
- [x] **Secrets Hygiene:** `.env` excluded in `.gitignore`; `.env.example` contains only safe development placeholders.
- [x] **Environment Validation:** NestJS validates required env vars at boot using Zod schema (`apps/api/src/config/env.schema.ts`), failing fast on invalid/missing config.
- [x] **HTTP Hardening:** `helmet` security headers, explicit `CORS_ORIGINS` allowlist with `credentials: true`, and strict JSON body size cap enabled in `apps/api/src/main.ts`.
- [x] **API Versioning & Input Validation:** Global `/api/v1` prefix, `ValidationPipe` with `whitelist: true` and `forbidNonWhitelisted: true` preventing mass assignment.
- [x] **Error Sanitization:** Global exception filter prevents raw stack traces or internal DB details from leaking in production responses.
- [x] **Database & Query Safety:** Prisma parameterized queries by default; no DB credentials in `apps/web`.

## Upcoming Phase Controls
- [x] **Phase 4:** Argon2id password hashing, HTTP-only `Secure` `SameSite=Lax` cookies, refresh token reuse detection, Redis login rate limits, `JwtAuthGuard`.
- [x] **Phase 8:** Transactional XP ledger (`$transaction` + unique `idempotency_key`), velocity burst flagging, public-only profile projection (no email/PII leaked), and `AdminRoleGuard` + `AdminAuditLog` on all admin XP/rank mutations.
- [ ] **Phase 6:** Server-authoritative exam timers, idempotent submission handling, attempt-owner IDOR checks.
- [x] **Phase 7:** Isolated Judge0 CE sandbox execution (`enable_network: false`, CPU/wall/memory/stack/process/disk limits, `64 KB` source & `32 KB` stdin caps, Redis user+IP rate limits, `CodeExecutionAuthGuard` active-user verification returning `401 AUTHENTICATION_REQUIRED`, IDOR ownership check on `/code/submissions/:id`, hidden test case input/expected/actual output redaction, zero `child_process` execution in main API).
- [x] **Phase 8:** Serializable atomic reward ledger transactions (`user_question_rewards` unique `(user_id, question_id)` constraint, non-negative balance check, unique `idempotency_key`, immutable `wallet_transactions`, duplicate pending redemption guard, automatic refund transaction on reject/cancel, and `AdminAuditLog` trail).
- [ ] **Phase 9:** 6-role Admin RBAC enforcement and immutable `admin_audit_logs`.
- [ ] **Phase 11:** Automated security test suite + OWASP ZAP baseline scan.
