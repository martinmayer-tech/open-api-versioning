---
title: "Build Log - 0000011-typescript-nestjs-sunset"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000011-typescript-nestjs-sunset

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000011-typescript-nestjs-sunset` |
| Pipeline start | `2026-12-10T19:04:32Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-10T19:04:32Z` |
| End | `2026-12-10T19:07:27Z` |
| Wall clock | `2` |
| Wall clock (s) | `175` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Backlog: this row works on 0000008. The entry closes when row 14 ships (2026-12-10T19:07:14Z)
- Adoption mode: standard-iterative (src/typescript-nestjs-versions exists) (2026-12-10T19:07:14Z)
- P0 exchange (problem): Q: Who is the user? / A: An API client that must learn when v1 retires. Source: backlog 0000008. (2026-12-10T19:07:14Z)
- P0 exchange (contract): Q: Which header values? / A: Deprecation @1796083200 and Sunset 30 Jun 2027 on every v1 response. Source: ADR-0021. (2026-12-10T19:07:14Z)
- P0 exchange (convention): Q: Where does a version declare retirement? / A: A RETIREMENT export in its own version.module file. Source: ADR-0006. (2026-12-10T19:07:14Z)
- P0 exchange (stack): Q: Which runtime? / A: Unchanged, Node 22 with NestJS 12.6. Source: discovery. (2026-12-10T19:07:14Z)
- P0 exchange (decomposition): Q: Does it fit the budget? / A: Size S, 1 point, inside the medium budget. Source: discovery coaching. (2026-12-10T19:07:14Z)
- P0 exchange (scope): Q: What is out? / A: A Link header, a notice page, removal of v1, headers on v2. Source: ADR-0021. (2026-12-10T19:07:14Z)
- P0 exchange (nfr): Q: Targets? / A: p95 under 50 ms and 90% line coverage, both unchanged. Source: 0000002 precedent. (2026-12-10T19:07:14Z)
- P0 exchange (security): Q: Auth and data? / A: No auth per ADR-0004. The headers hold fixed dates and no request data. (2026-12-10T19:07:14Z)
- P0 exchange (risks): Q: Main risks? / A: A clock-bound test (medium, low). A loose path prefix match (low, low). (2026-12-10T19:07:15Z)
- Scope Lock (happy path): A client calls v1 and gets the user with both retirement headers [source: agent] (2026-12-10T19:07:15Z)
- Scope Lock (first-run path): The server starts with v1 marked as retiring and needs no set-up [source: agent] (2026-12-10T19:07:15Z)
- Scope Lock (error path): A v1 404 or 400 carries both headers. v2 and unknown versions carry neither [source: agent] (2026-12-10T19:07:15Z)
- Scope Lock (cross-session continuity): not applicable, the dates are constants [source: agent] (2026-12-10T19:07:15Z)
- Scope Lock complete. All four scenario paths captured. (2026-12-10T19:07:15Z)
- Baseline: clean clone at main plus the run start, 216 passed across seven components, 0 failed (2026-12-10T19:07:24Z)
- Design confirmed: agent (2026-12-10T19:07:27Z)
- Complete: P0 (2026-12-10T19:07:27Z)
- Complete: P0 (2026-12-10T19:07:27Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-10T19:07:27Z` |
| End | `2026-12-10T19:08:13Z` |
| Wall clock | `0` |
| Wall clock (s) | `46` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Deviation: decisions-index titles shortened to stay under its 250-word limit (2026-12-10T19:08:13Z)
- Complete: P1 (2026-12-10T19:08:13Z)
- Complete: P1 (2026-12-10T19:08:13Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-10T19:08:13Z` |
| End | `2026-12-10T19:11:17Z` |
| Wall clock | `3` |
| Wall clock (s) | `184` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- RED: U1 (2026-12-10T19:08:23Z)
- GREEN: U1 (2026-12-10T19:08:31Z)
- Done: U1 (code, inline, none, 2026-12-10T19:08:31Z)
- Tests run: REQ-002: test/unit/retirement.spec.ts (2026-12-10T19:08:31Z)
- RED: U2 (2026-12-10T19:09:03Z)
- GREEN: U2 (2026-12-10T19:09:40Z)
- Done: U2 (code, inline, none, 2026-12-10T19:09:40Z)
- Tests run: REQ-001 REQ-002: test/api/retirement.spec.ts, test/api/v1.spec.ts, test/api/v2.spec.ts, test/system/live-server.spec.ts (2026-12-10T19:09:40Z)
- RED: U3 (2026-12-10T19:10:24Z)
- GREEN: U3 (2026-12-10T19:10:25Z)
- Done: U3 (content, inline, none, 2026-12-10T19:10:25Z)
- Tests run: full suite: 238 passed, 0 failed (pytest 40, jest 50, go 23, phpunit 27, dotnet 36, java 38, rust 24), exit 0 (2026-12-10T19:11:17Z)
- Complete: P2 (2026-12-10T19:11:17Z)
- Complete: P2 (2026-12-10T19:11:17Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-10T19:11:17Z` |
| End | `2026-12-10T19:13:48Z` |
| Wall clock | `2` |
| Wall clock (s) | `151` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Library audit: pass, no new dependency (2026-12-10T19:12:11Z)
- Semantic correctness: 6 of 6 criteria map to tests in v1.spec.ts, v2.spec.ts, retirement.spec.ts (api and unit) (2026-12-10T19:12:11Z)
- Lint and typecheck: tsc --noEmit exit 0. No linter declared (2026-12-10T19:12:11Z)
- Live check: 6 of 6 criteria verified on the built app, REQ-002 AC-2 with a temporary v3 module (2026-12-10T19:12:11Z)
- Security review: inline, 8 low findings, none open above low (2026-12-10T19:12:11Z)
- Archetype gates: none installed, exit 0 (2026-12-10T19:12:11Z)
- Docs edit pass: dispatched to a subagent, 137 added lines (2026-12-10T19:12:11Z)
- Docs edit pass: 2 cycles, 10 fixes, prose-check and docs-check exit 0. Main fix: the ADR-0023 context now names the filters that bypass an interceptor (2026-12-10T19:13:26Z)
- Self-correction: configure-app.ts imported express types the component does not declare. It now uses the Node http types (2026-12-10T19:13:48Z)
- Tests run: clean clone at f447ecb: 238 passed, 0 failed. No new or inherited failing suite (2026-12-10T19:13:48Z)
- Accepted: 6 of 6 criteria verified, no finding above low (2026-12-10T19:13:48Z)
- Complete: P3 (2026-12-10T19:13:48Z)
- Complete: P3 (2026-12-10T19:13:48Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-10T19:13:48Z` |
| End | `2026-12-10T19:15:13Z` |
| Wall clock | `1` |
| Wall clock (s) | `85` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 1 (2026-12-10T19:14:06Z)
- Complete: P4 (2026-12-10T19:14:06Z)

- P4 closed: 2026-12-10T19:15:13Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `9` |
| Total wall clock | `10` |
| Total wall clock (s) | `641` |
| Total agents spawned | `1` |
| Total MCP calls | `0` |
| Phases using parallelism | `0` |
| Primary tier agent calls | `1` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `1` |
| Phases skipped | `none` |
- CI duration: 16s (run 48625759571, 2026-12-10T19:15:26Z)
- Merged: PR #11 (2026-12-10T19:15:13Z)
