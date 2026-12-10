---
title: "Build Log - 0000002-typescript-nestjs-versions"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000002-typescript-nestjs-versions

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000002-typescript-nestjs-versions` |
| Pipeline start | `2026-12-10T04:34:25Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-10T04:34:25Z` |
| End | `2026-12-10T04:35:30Z` |
| Wall clock | `1` |
| Wall clock (s) | `65` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Baseline: python-fastapi-versions suite, 26 passed in a clean clone. Output at the session scratchpad. (2026-12-10T04:34:41Z)
- Pre-flight: branch claude/zealous-feynman-l3fomx at origin/main 4b61509 after the PR #1 merge. (2026-12-10T04:34:41Z)
- Backlog pickup: 0000008 (sunset headers) left, it serves no NestJS need. 0000009 (pack-tests) left, it is a pack fix outside this row. (2026-12-10T04:34:41Z)
- Adoption mode: standard-iterative (archive 0000001 present). (2026-12-10T04:34:41Z)
- P0 exchange (problem): Q: Who is the user and what is the problem? / A: A developer who wants two major API versions side by side in one NestJS codebase. Source: north-star goal, roadmap row 2. (2026-12-10T04:35:15Z)
- P0 exchange (contract): Q: Which contract? / A: The shared users contract from ADR-0001 and the FastAPI prototype. A non-integer id returns 400, the NestJS ParseIntPipe default. Source: ADR-0001. (2026-12-10T04:35:15Z)
- P0 exchange (convention): Q: How do versions join by convention? / A: A loader reads src/versions/v*/ folders and imports each module, then AppModule registers them. URI versioning routes /api/vN. Source: north-star goal. (2026-12-10T04:35:15Z)
- P0 exchange (stack): Q: Which test toolchain? / A: Jest 30 with @swc/jest, because SWC emits decorator metadata that Nest DI needs. tsc runs the typecheck. Source: good practice. (2026-12-10T04:35:15Z)
- P0 exchange (decomposition): Q: Does it fit the budget? / A: Size M, 2 points, inside the medium budget. Source: discovery coaching. (2026-12-10T04:35:16Z)
- P0 exchange (scope): Q: What is out? / A: Auth, rate limiting, writes, persistence, header versioning, OpenAPI UI. Sunset headers stay in backlog 0000008. Source: ADR-0004. (2026-12-10T04:35:16Z)
- P0 exchange (nfr): Q: Targets? / A: p95 under 50 ms locally, 90% line coverage, no high advisory. Source: 0000001 precedent. (2026-12-10T04:35:16Z)
- P0 exchange (security): Q: Auth and data? / A: No auth per ADR-0004. Synthetic public data, no PII. (2026-12-10T04:35:16Z)
- P0 exchange (risks): Q: Main risks? / A: TypeScript 7 may not support legacy decorators (medium, medium). pack-tests CI failure needs human approval at merge (high, medium). (2026-12-10T04:35:16Z)
- Scope Lock (happy path): A client fetches user 1 on v1 and v2 and gets the shape for each version [source: agent] (2026-12-10T04:35:16Z)
- Scope Lock (first-run path): The app starts with two seeded users and needs no set-up [source: agent] (2026-12-10T04:35:16Z)
- Scope Lock (error path): An unknown id returns 404 USER_NOT_FOUND, a bad id 400, an unknown version 404 [source: agent] (2026-12-10T04:35:16Z)
- Scope Lock (cross-session continuity): not applicable, the service holds no changing state [source: agent] (2026-12-10T04:35:16Z)
- Scope Lock complete. All four scenario paths captured. (2026-12-10T04:35:16Z)
- Version: 0.2.0 (minor bump, new component) (2026-12-10T04:35:30Z)
- Run speed: standard (2026-12-10T04:35:30Z) (2026-12-10T04:35:30Z)
- Design confirmed: agent (2026-12-10T04:35:30Z) (2026-12-10T04:35:30Z)
- Complete: P0 (2026-12-10T04:35:30Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-10T04:35:39Z` |
| End | `2026-12-10T04:36:54Z` |
| Wall clock | `1` |
| Wall clock (s) | `75` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `2` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Version: @nestjs/core 12.6.3 latest at registry.npmjs.org (2026-12-10T04:36:53Z) (2026-12-10T04:36:53Z)
- Version: @nestjs/common 12.6.3 latest at registry.npmjs.org (2026-12-10T04:36:53Z) (2026-12-10T04:36:53Z)
- Version: @nestjs/platform-express 12.6.3 latest at registry.npmjs.org (2026-12-10T04:36:53Z) (2026-12-10T04:36:53Z)
- Version: @nestjs/testing 12.6.3 latest at registry.npmjs.org (2026-12-10T04:36:53Z) (2026-12-10T04:36:53Z)
- Version: reflect-metadata 0.2.2 latest at registry.npmjs.org (2026-12-10T04:36:53Z) (2026-12-10T04:36:54Z)
- Version: rxjs 7.8.2 latest at registry.npmjs.org (2026-12-10T04:36:53Z) (2026-12-10T04:36:54Z)
- Version: typescript 7.0.2 latest at registry.npmjs.org (2026-12-10T04:36:53Z) (2026-12-10T04:36:54Z)
- Version: jest 30.5.2 latest at registry.npmjs.org (2026-12-10T04:36:53Z) (2026-12-10T04:36:54Z)
- Version: @swc/core 1.16.30 latest at registry.npmjs.org (2026-12-10T04:36:53Z) (2026-12-10T04:36:54Z)
- Version: @swc/jest 0.2.39 latest at registry.npmjs.org (2026-12-10T04:36:53Z) (2026-12-10T04:36:54Z)
- Version: supertest 7.3.2 latest at registry.npmjs.org (2026-12-10T04:36:53Z) (2026-12-10T04:36:54Z)
- Version: @types/jest 30.0.0 latest at registry.npmjs.org (2026-12-10T04:36:53Z) (2026-12-10T04:36:54Z)
- Version: @types/supertest 7.2.1 latest at registry.npmjs.org (2026-12-10T04:36:53Z) (2026-12-10T04:36:54Z)
- Version: @types/node 26.6.11 latest at registry.npmjs.org (2026-12-10T04:36:53Z) (2026-12-10T04:36:54Z)
- Agents: 2 subagents for requirements (sonnet, primary) and scope, risk, glossary (haiku, cheaper) (2026-12-10T04:36:54Z)
- Complete: P1 (2026-12-10T04:36:54Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-10T04:36:59Z` |
| End | `2026-12-10T04:41:11Z` |
| Wall clock | `4` |
| Wall clock (s) | `252` |
| Model tier | primary |
| Skills loaded | ravintio-implement,ravintio-test-writer,ravintio-implementer,ravintio-refactor |
| Agents spawned | `6` |
| MCP calls | `0` |
| Parallel task batches | `3` |
| Notes | `none` |
- RED: U1 (2026-12-10T04:38:05Z)
- GREEN: U1 (2026-12-10T04:38:24Z)
- Tests run: REQ-003: test/unit, test/api/core.spec.ts (2026-12-10T04:38:44Z) (2026-12-10T04:38:44Z)
- Deviation: NestJS 12 is ESM only, so Jest compiles @nestjs packages with SWC (ADR-0006 revision). (2026-12-10T04:38:44Z)
- Deviation: U1 ran in one subagent with RED and GREEN marked by the subagent, not inline. (2026-12-10T04:38:44Z)
- Done: U1 (code, primary, high, 2026-12-10T04:38:44Z)
- RED: U2 (2026-12-10T04:39:04Z)
- GREEN: U2 (2026-12-10T04:39:09Z)
- RED: U3 (2026-12-10T04:39:14Z)
- GREEN: U3 (2026-12-10T04:39:17Z)
- Done: U4 (config, cheaper, low, 2026-12-10T04:39:17Z)
- Done: U2 (code, primary, medium, 2026-12-10T04:39:21Z)
- Tests run: REQ-001: test/api/v1.spec.ts, test/unit (2026-12-10T04:39:21Z) (2026-12-10T04:39:21Z)
- Done: U3 (code, primary, medium, 2026-12-10T04:39:27Z)
- Tests run: REQ-002: test/api/v2.spec.ts, test/unit (2026-12-10T04:39:27Z) (2026-12-10T04:39:27Z)
- Done: U6 (test, primary, high, 2026-12-10T04:40:20Z)
- Tests run: REQ-003: test/api/loading.spec.ts, test/system/live-server.spec.ts (2026-12-10T04:40:20Z) (2026-12-10T04:40:20Z)
- RED: U5 (2026-12-10T04:40:48Z)
- GREEN: U5 (2026-12-10T04:40:49Z)
- Done: U5 (docs, primary, high, 2026-12-10T04:40:49Z)
- Tests run: full suite: 54 passed, 0 failed (2026-12-10T04:41:11Z) (2026-12-10T04:41:11Z)
- Deviation: the improvement loop runs once for the component as the P3 fresh-context review. (2026-12-10T04:41:11Z)
- Complete: P2 (2026-12-10T04:41:11Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-10T04:41:16Z` |
| End | `2026-12-10T04:43:31Z` |
| Wall clock | `2` |
| Wall clock (s) | `135` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `2` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Docs edit pass: 13 docs, 1 cycle, 16 fixes, prose-check exit 0. The orchestrator restored the latency mention in test-coverage.md. (2026-12-10T04:42:11Z)
- Improve: REQ-003 (U4): CI audit step and a Node engines field, from the fresh-context review (2026-12-10T04:43:02Z) (2026-12-10T04:43:03Z)
- Complete: P3 (2026-12-10T04:43:31Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-10T04:43:42Z` |
| End | `2026-12-10T12:46:07Z` |
| Wall clock | `482` |
| Wall clock (s) | `28945` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 1 (review fixes) (2026-12-10T04:43:42Z)
- Complete: P4 (2026-12-10T04:43:42Z)

- P4 closed: 2026-12-10T12:46:07Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `491` |
| Total wall clock (s) | `29502` |
| Total agents spawned | `10` |
| Total MCP calls | `0` |
| Phases using parallelism | `3` |
| Primary tier agent calls | `10` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `1` |
| Phases skipped | `none` |
- CI duration: 22s (run 48474192422, 2026-12-10T12:46:18Z)
- Merged: PR #2 (2026-12-10T12:46:07Z)
