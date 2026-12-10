---
title: "Build Log - 0000025-typescript-nestjs-security"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000025-typescript-nestjs-security

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000025-typescript-nestjs-security` |
| Pipeline start | `2026-12-10T20:52:50Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-10T20:52:50Z` |
| End | `2026-12-10T20:55:46Z` |
| Wall clock | `2` |
| Wall clock (s) | `176` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Backlog: this row works on 0000018. The entry closes in this run, and its folder goes now (2026-12-10T20:55:45Z)
- Adoption mode: standard-iterative (src/typescript-nestjs-versions exists) (2026-12-10T20:55:45Z)
- P0 exchange (problem): Q: Who is the user? / A: A maintainer who needs the NestJS prototype with no open finding. Source: backlog 0000018. (2026-12-10T20:55:45Z)
- P0 exchange (contract): Q: Does the users contract change? / A: No. A non-integer id still gets the default 400. Source: ADR-0029. (2026-12-10T20:55:45Z)
- P0 exchange (findings): Q: Do the 5 findings still hold on main? / A: S-002 no longer holds, S-004 holds in part, and the rest hold. Source: discovery. (2026-12-10T20:55:45Z)
- P0 exchange (stack): Q: Which runtime? / A: Unchanged, Node 22 or later with NestJS 12.6.3. CI pins the ubuntu-26.04 image with Node 24. Source: discovery. (2026-12-10T20:55:45Z)
- P0 exchange (decomposition): Q: Does it fit the budget? / A: Size S, 1 point, inside the medium budget. Source: discovery coaching. (2026-12-10T20:55:45Z)
- P0 exchange (scope): Q: What is out? / A: Auth, rate limits, helmet, a Host header check, and contract changes. Source: ADR-0004 and ADR-0029. (2026-12-10T20:55:45Z)
- P0 exchange (nfr): Q: Targets? / A: p95 under 50 ms and 90% line coverage, both unchanged. Source: 0000002 precedent. (2026-12-10T20:55:45Z)
- P0 exchange (security): Q: Auth and data? / A: No auth per ADR-0004. The run applies the ADR-0029 baseline. (source: ADR-0029) (2026-12-10T20:55:45Z)
- P0 exchange (risks): Q: Main risks? / A: A package that needs its install script (low, medium). The Express 404 skipping nosniff (medium, low). (2026-12-10T20:55:45Z)
- Scope Lock (happy path): A client calls v1 and gets the user with nosniff and no X-Powered-By [source: agent] (2026-12-10T20:55:46Z)
- Scope Lock (first-run path): npm ci installs with no package script [source: agent] (2026-12-10T20:55:46Z)
- Scope Lock (error path): An id of 0 gets 400, and an unknown route gets 404 with nosniff [source: agent] (2026-12-10T20:55:46Z)
- Scope Lock (cross-session continuity): not applicable, the app holds no state [source: agent] (2026-12-10T20:55:46Z)
- Scope Lock complete. All four scenario paths captured. (2026-12-10T20:55:46Z)
- Baseline: clean clone at main plus the run start, 372 passed across seven components, 0 failed (2026-12-10T20:55:46Z)
- Design confirmed: agent (2026-12-10T20:55:46Z)
- Complete: P0 (2026-12-10T20:55:46Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-10T20:55:46Z` |
| End | `2026-12-10T20:56:54Z` |
| Wall clock | `1` |
| Wall clock (s) | `68` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Dependency check: no new package. The run turns off install scripts and keeps the existing pins (2026-12-10T20:56:54Z)
- Consistency check: clean (2026-12-10T20:56:54Z)
- Complete: P1 (2026-12-10T20:56:54Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-10T20:56:54Z` |
| End | `2026-12-10T21:00:55Z` |
| Wall clock | `4` |
| Wall clock (s) | `241` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- RED: U1 (2026-12-10T20:56:59Z)
- GREEN: U1 (2026-12-10T20:57:24Z)
- Tests run: REQ-001: test/api/hardening.spec.ts, test/system/live-server.spec.ts, full component jest 62 passed (2026-12-10T20:57:24Z)
- Done: U1 (code, inline, none, 2026-12-10T20:57:24Z)
- RED: U2 (2026-12-10T20:57:36Z)
- GREEN: U2 (2026-12-10T20:57:54Z)
- Tests run: REQ-002: test/unit/supply-chain.spec.ts, plus a fresh npm ci with .npmrc and 62 passed (2026-12-10T20:57:54Z)
- Done: U2 (code, inline, none, 2026-12-10T20:57:54Z)
- RED: U3 (2026-12-10T20:58:22Z)
- GREEN: U3 (2026-12-10T20:58:27Z)
- Docs: docs-check check and ship ok, prose-check ok on 10 changed docs (2026-12-10T20:58:27Z)
- Done: U3 (content, inline, none, 2026-12-10T20:58:27Z)
- Docs correction: docs-check ship names decisions-index.md. The ADR-0031 row lands at ship, when the ADR becomes accepted (2026-12-10T20:58:36Z)
- Tests run: full suite: 387 passed, 0 failed, clean clone at 548c0a0 (2026-12-10T21:00:55Z)
- Complete: P2 (2026-12-10T21:00:55Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-10T21:00:55Z` |
| End | `2026-12-10T21:03:01Z` |
| Wall clock | `2` |
| Wall clock (s) | `126` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Docs edit pass: 1 cycle, 12 fixes across 7 docs. The main fix: the ADR and contract now say only the /api 404 echoes the path as JSON. prose-check exit 0 (2026-12-10T21:03:00Z)
- Self-corrections: 0 (2026-12-10T21:03:00Z)
- Complete: P3 (2026-12-10T21:03:01Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-10T21:03:01Z` |
| End | `2026-12-10T21:04:07Z` |
| Wall clock | `1` |
| Wall clock (s) | `66` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P4 (2026-12-10T21:03:07Z)

- P4 closed: 2026-12-10T21:04:07Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `11` |
| Total wall clock (s) | `677` |
| Total agents spawned | `1` |
| Total MCP calls | `0` |
| Phases using parallelism | `1` |
| Primary tier agent calls | `1` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `0` |
| Phases skipped | `none` |
- CI duration: 27s (run 48646968533, 2026-12-10T21:04:17Z)
- Merged: PR #19 (2026-12-10T21:04:07Z)
