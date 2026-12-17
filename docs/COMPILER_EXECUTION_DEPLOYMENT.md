# Compiler & Code Execution Engine Deployment Guide

PrepForge isolates untrusted user code execution away from the Node.js NestJS API (`apps/api`) using **Judge0 CE (`1.14.0`)**.

## 1. Verified Active Compilers & Runtimes

The backend dynamically queries `${JUDGE0_URL}/languages` and caches active runtimes in Redis (5-minute TTL), mapping them against the central `code_language_configs` table:

| Order | Key | Language | Judge0 ID | Active Compiler / Runtime | Monaco ID |
| --- | --- | --- | --- | --- | --- |
| 1 | `c` | C | `103` | GCC `14.1.0` | `c` |
| 2 | `cpp` | C++ | `105` | GCC `14.1.0` | `cpp` |
| 3 | `java` | Java | `91` | OpenJDK `17.0.6` LTS | `java` |
| 4 | `python` | Python | `113` | Python `3.14.0` | `python` |
| 5 | `javascript` | JavaScript | `102` | Node.js `22.08.0` LTS | `javascript` |
| 6 | `typescript` | TypeScript | `101` | TypeScript `5.6.2` (Node.js) | `typescript` |
| 7 | `csharp` | C# | `51` | Mono `6.6.0.161` | `csharp` |
| 8 | `go` | Go | `107` | Go `1.23.5` | `go` |
| 9 | `php` | PHP | `98` | PHP `8.3.11` | `php` |
| 10 | `rust` | Rust | `108` | Rust `1.85.0` | `rust` |

> **C# Note:** Standard Judge0 CE `1.14.0` exposes C# via `Mono 6.6.0.161` (ID `51`), which is accurately displayed in the UI. For modern `.NET 8/9 SDK` Roslyn execution in self-hosted environments, swap to a custom Judge0 Extra worker image exposing `.NET SDK` and update `code_language_configs.judge0_language_id` + `compiler_version` in PostgreSQL without changing frontend code.

## 2. Deployment Options

### Option A: Self-Hosted Judge0 CE via Docker (Recommended for Production)
1. Provision Linux host with Docker Compose and `cgroup` isolate permissions.
2. Create `infra/docker/judge0.conf` with strong `POSTGRES_PASSWORD`, `REDIS_PASSWORD`, and `AUTHN_TOKEN`.
3. Start pinned Judge0 CE `1.14.0`:
   ```bash
   docker compose -f infra/docker/docker-compose.judge0.yml up -d
   ```
4. Set `.env`:
   ```env
   JUDGE0_URL="http://localhost:2358"
   JUDGE0_AUTH_TOKEN="<your_authn_token>"
   ```

### Option B: Judge0 CE Public / Dedicated Endpoint (Used When Docker Is Unavailable)
Set in `.env`:
```env
JUDGE0_URL="https://ce.judge0.com"
JUDGE0_AUTH_TOKEN=""
```

## 3. Sandbox & Resource Isolation Settings

Every submission enforces:
- `enable_network: false`
- `cpu_time_limit`: `2.0s–4.0s`
- `wall_time_limit`: `5.0s–10.0s`
- `memory_limit`: `262144 KB`–`384000 KB`
- `stack_limit`: `64000 KB`
- `max_processes_and_or_threads`: `64`
- `max_file_size`: `2048 KB`
- Source cap: `64 KB`, stdin cap: `32 KB`
- Auth & Rate limit: Mandatory `CodeExecutionAuthGuard` + Redis rate limiting (`20` req/min per user and IP).

## 4. Version Pinning & Safe Upgrade Process

- Production Docker images in `infra/docker/docker-compose.judge0.yml` are pinned to exact tags (`judge0/judge0:1.14.0`, `postgres:16.2-alpine`, `redis:7.2.4-alpine`).
- **Never** auto-upgrade `latest` images in production.
- To upgrade a runtime:
  1. Deploy candidate image tag in staging.
  2. Query `GET /languages` to verify active compiler IDs and versions.
  3. Update `SEEDED_CODE_LANGUAGES` in `apps/api/prisma/seed-code-execution.ts` and re-run `db:seed`.
  4. Execute the full 10-language integration suite before promoting to production.
