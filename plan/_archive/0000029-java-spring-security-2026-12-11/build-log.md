---
title: "Build Log - 0000029-java-spring-security"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000029-java-spring-security

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000029-java-spring-security` |
| Pipeline start | `2026-12-11T03:30:04Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-11T03:30:04Z` |
| End | `2026-12-11T03:32:16Z` |
| Wall clock | `2` |
| Wall clock (s) | `132` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Backlog: this row works on 0000022. The entry closes in this run, and its folder goes now (2026-12-11T03:32:15Z)
- Adoption mode: standard-iterative (src/java-spring-versions exists) (2026-12-11T03:32:15Z)
- P0 exchange (problem): Q: Who is the user? / A: A maintainer who needs the Spring prototype with no open finding. Source: backlog 0000022. (2026-12-11T03:32:15Z)
- P0 exchange (contract): Q: Does the users contract change? / A: No. The INVALID_ID message keeps the id, capped at 64 bytes. Source: ADR-0029. (2026-12-11T03:32:15Z)
- P0 exchange (findings): Q: Do all 9 open findings still hold on main? / A: Yes. Discovery checked each one. Source: discovery. (2026-12-11T03:32:15Z)
- P0 exchange (stack): Q: Which runtime? / A: Java 25 and Spring Boot 4.2, unchanged. Tomcat moves to 11.0.30. CI pins ubuntu-26.04. Source: the last green main run. (2026-12-11T03:32:15Z)
- P0 exchange (decomposition): Q: Does it fit the budget? / A: Size S, 3 points, inside the medium budget. Source: discovery coaching. (2026-12-11T03:32:15Z)
- P0 exchange (scope): Q: What is out? / A: Auth, rate limits, a strict version parser, and contract changes. Source: ADR-0004, ADR-0015, and ADR-0029. (2026-12-11T03:32:15Z)
- P0 exchange (nfr): Q: Targets? / A: p95 under 50 ms and 90% line coverage, both unchanged. Source: 0000006 precedent. (2026-12-11T03:32:15Z)
- P0 exchange (security): Q: Auth and data? / A: No auth per ADR-0004. The run applies the ADR-0029 baseline. (source: ADR-0029) (2026-12-11T03:32:15Z)
- P0 exchange (risks): Q: Main risks? / A: Tomcat 11.0.30 breaking Spring Boot 4.2.0 (low, medium). A startup path the address check misses (low, medium). (2026-12-11T03:32:15Z)
- Scope Lock (happy path): A client calls v1 with Host localhost:8080 and gets the user with nosniff [source: agent] (2026-12-11T03:32:15Z)
- Scope Lock (first-run path): mvnw spring-boot:run listens on 127.0.0.1:8080 [source: agent] (2026-12-11T03:32:15Z)
- Scope Lock (error path): --server.address=0.0.0.0 exits 2, a foreign Host gets a 400, and a long id gets a 64-byte echo [source: agent] (2026-12-11T03:32:16Z)
- Scope Lock (cross-session continuity): not applicable, the app holds no state [source: agent] (2026-12-11T03:32:16Z)
- Scope Lock complete. All four scenario paths captured. (2026-12-11T03:32:16Z)
- Design confirmed: agent (2026-12-11T03:32:16Z)
- Complete: P0 (2026-12-11T03:32:16Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-11T03:32:35Z` |
| End | `2026-12-11T03:34:38Z` |
| Wall clock | `2` |
| Wall clock (s) | `123` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Dependency check: no new package. Tomcat moves from 11.0.27 to 11.0.30, a patch of a managed dependency (ADR-0035) (2026-12-11T03:34:38Z)
- Consistency check: clean (2026-12-11T03:34:38Z)
- Complete: P1 (2026-12-11T03:34:38Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-11T03:34:38Z` |
| End | `2026-12-11T03:40:50Z` |
| Wall clock | `6` |
| Wall clock (s) | `372` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- RED: U1 (2026-12-11T03:34:52Z)
- GREEN: U1 (2026-12-11T03:35:31Z)
- Done: U1 (code, inline, none, 2026-12-11T03:35:31Z)
- Tests run: REQ-001: HardeningTest.java, UsersCoreTest.java, V1Test.java, V2Test.java, LiveServerTest.java (2026-12-11T03:35:31Z)
- RED: U2 (2026-12-11T03:35:49Z)
- GREEN: U2 (2026-12-11T03:36:52Z)
- Done: U2 (code, inline, none, 2026-12-11T03:36:52Z)
- Tests run: REQ-002: LoopbackAddressTest.java, StartCheckTest.java, LocalHostTest.java, and the component's MockMvc tests (2026-12-11T03:36:52Z)
- RED: U3 (2026-12-11T03:37:04Z)
- GREEN: U3 (2026-12-11T03:37:50Z)
- Done: U3 (code, inline, none, 2026-12-11T03:37:50Z)
- Tests run: REQ-003: BuildTest.java, ConventionTest.java, LiveServerTest.java (2026-12-11T03:37:50Z)
- RED: U4 (2026-12-11T03:38:37Z)
- GREEN: U4 (2026-12-11T03:38:52Z)
- Done: U4 (content, inline, none, 2026-12-11T03:38:52Z)
- Baseline: full suite green in a clean clone before P2, 439 passed, 0 failed (2026-12-11T03:38:52Z)
- Tests run: full suite: 478 passed, 0 failed, clean clone at ca69659 (2026-12-11T03:40:50Z)
- Complete: P2 (2026-12-11T03:40:50Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-11T03:40:50Z` |
| End | `2026-12-11T03:42:57Z` |
| Wall clock | `2` |
| Wall clock (s) | `127` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Docs edit pass: 12 changed docs, 1 cycle, 4 fixes, prose-check exit 0 (2026-12-11T03:42:57Z)
- Complete: P3 (2026-12-11T03:42:57Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-11T03:43:00Z` |
| End | `2026-12-11T03:44:29Z` |
| Wall clock | `1` |
| Wall clock (s) | `89` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 3 (2026-12-11T03:43:00Z)
- Complete: P4 (2026-12-11T03:43:00Z)

- P4 closed: 2026-12-11T03:44:29Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `14` |
| Total wall clock (s) | `865` |
| Total agents spawned | `1` |
| Total MCP calls | `0` |
| Phases using parallelism | `1` |
| Primary tier agent calls | `1` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `3` |
| Phases skipped | `none` |
- CI duration: 25s (run 48707934211, 2026-12-11T03:44:39Z)
- Merged: PR #23 (2026-12-11T03:44:29Z)
