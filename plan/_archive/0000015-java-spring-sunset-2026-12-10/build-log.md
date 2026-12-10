---
title: "Build Log - 0000015-java-spring-sunset"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000015-java-spring-sunset

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000015-java-spring-sunset` |
| Pipeline start | `2026-12-10T19:57:30Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-10T19:57:30Z` |
| End | `2026-12-10T20:00:02Z` |
| Wall clock | `2` |
| Wall clock (s) | `152` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Backlog: this row works on 0000008. The entry closes when row 14 ships (2026-12-10T19:58:53Z)
- Adoption mode: standard-iterative (src/java-spring-versions exists) (2026-12-10T19:58:53Z)
- P0 exchange (problem): Q: Who is the user? / A: An API client that must learn when v1 retires. Source: backlog 0000008. (2026-12-10T19:58:53Z)
- P0 exchange (contract): Q: Which header values? / A: Deprecation @1796083200 and Sunset 30 Jun 2027 on every v1 response. Source: ADR-0021. (2026-12-10T19:58:53Z)
- P0 exchange (convention): Q: Where does a version declare retirement? / A: A VersionRetirement bean in its own apiversions.versions.vN package. Source: ADR-0015. (2026-12-10T19:58:53Z)
- P0 exchange (stack): Q: Which runtime? / A: Unchanged, Java 25 with Spring Boot 4.2. Source: discovery. (2026-12-10T19:58:53Z)
- P0 exchange (decomposition): Q: Does it fit the budget? / A: Size S, 1 point, inside the medium budget. Source: discovery coaching. (2026-12-10T19:58:53Z)
- P0 exchange (scope): Q: What is out? / A: A Link header, a notice page, removal of v1, headers on v2. Source: ADR-0021. (2026-12-10T19:58:53Z)
- P0 exchange (nfr): Q: Targets? / A: p95 under 50 ms and 90% line coverage, both unchanged. Source: 0000006 precedent. (2026-12-10T19:58:53Z)
- P0 exchange (security): Q: Auth and data? / A: No auth per ADR-0004. The headers hold fixed dates and no request data. (2026-12-10T19:58:53Z)
- P0 exchange (risks): Q: Main risks? / A: A 405 or unmapped v1 path missing the headers (medium, medium). The v1.0 alias missing them (medium, low). (2026-12-10T19:58:53Z)
- Scope Lock (happy path): A client calls v1 and gets the user with both retirement headers [source: agent] (2026-12-10T19:58:53Z)
- Scope Lock (first-run path): The server starts with v1 marked as retiring and needs no set-up [source: agent] (2026-12-10T19:58:53Z)
- Scope Lock (error path): A v1 404, 400, or 405 carries both headers. v2 and unknown versions carry neither [source: agent] (2026-12-10T19:58:53Z)
- Scope Lock (cross-session continuity): not applicable, the dates are constants [source: agent] (2026-12-10T19:58:53Z)
- Scope Lock complete. All four scenario paths captured. (2026-12-10T19:58:53Z)
- Baseline: clean clone at main plus the run start, 285 passed across seven components, 0 failed (2026-12-10T19:59:54Z)
- Design confirmed: agent (2026-12-10T19:59:54Z)
- Complete: P0 (2026-12-10T20:00:02Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-10T20:00:02Z` |
| End | `2026-12-10T20:00:22Z` |
| Wall clock | `0` |
| Wall clock (s) | `20` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P1 (2026-12-10T20:00:22Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-10T20:00:22Z` |
| End | `2026-12-10T20:05:23Z` |
| Wall clock | `5` |
| Wall clock (s) | `301` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- RED: U1 (2026-12-10T20:00:34Z)
- GREEN: U1 (2026-12-10T20:00:51Z)
- Done: U1 (code, inline, none, 2026-12-10T20:00:51Z)
- Tests run: REQ-002: src/test/java/apiversions/versions/RetirementTest.java (2026-12-10T20:00:51Z)
- RED: U2 (2026-12-10T20:01:36Z)
- GREEN: U2 (2026-12-10T20:03:06Z)
- Done: U2 (code, inline, none, 2026-12-10T20:03:06Z)
- Deviation: RetirementHeaderFilter lives in package apiversions beside VersionedHandlerMapping, not apiversions.versions, so it can call the package-private versionOf. RetirementHeaderFilterTest is a new test file (2026-12-10T20:03:06Z)
- Tests run: REQ-001, REQ-002: RetirementHeaderTest.java, RetirementHeaderFilterTest.java, LiveServerTest.java. mvnw verify passed with 68 tests and 97.8% line coverage (2026-12-10T20:03:06Z)
- RED: U3 (2026-12-10T20:04:27Z)
- GREEN: U3 (2026-12-10T20:04:28Z)
- Done: U3 (content, inline, none, 2026-12-10T20:04:28Z)
- Deviation: the five shipped components and Spring still listed the retirement headers as deferred in component.yml and docs/scope.md. U3 moves them to in scope. Rows 8 to 12 missed this (2026-12-10T20:04:28Z)
- Tests run: full suite: 315 passed, 0 failed (2026-12-10T20:05:23Z)
- Complete: P2 (2026-12-10T20:05:23Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-10T20:05:23Z` |
| End | `2026-12-10T20:08:06Z` |
| Wall clock | `2` |
| Wall clock (s) | `163` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Deviation: the pom version moves to 0.7.0 to match component.yml, as earlier rows did for their manifests. mvnw verify passed after the change (2026-12-10T20:06:39Z)
- Docs edit pass: 1 cycle, 7 fixes in ADR-0027, the component README, interface-contract, and test-coverage. Prose-check exit 0. (2026-12-10T20:06:39Z)
- Library audit: pass, no new dependency (2026-12-10T20:07:07Z)
- Semantic correctness: 6 of 6 criteria map to tests in RetirementTest.java and RetirementHeaderTest.java (2026-12-10T20:07:07Z)
- Lint and typecheck: the stack declares none beyond javac in mvnw verify, which compiled clean (2026-12-10T20:07:07Z)
- Live check: 6 of 6 criteria verified on the built jar, REQ-002 AC-2 with a temporary v3 package (2026-12-10T20:07:07Z)
- Security review: inline, 8 low findings, none open above low (2026-12-10T20:07:07Z)
- Archetype gates: none installed, exit 0 (2026-12-10T20:07:07Z)
- Docs edit pass: dispatched to a subagent, more than 30 added lines (2026-12-10T20:07:07Z)
- Tests run: clean clone at 491a306: 315 passed, 0 failed. No new or inherited failing suite (2026-12-10T20:08:06Z)
- Complete: P3 (2026-12-10T20:08:06Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-10T20:08:06Z` |
| End | `2026-12-10T20:09:53Z` |
| Wall clock | `1` |
| Wall clock (s) | `107` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 0 (2026-12-10T20:08:22Z)
- Complete: P4 (2026-12-10T20:08:22Z)

- P4 closed: 2026-12-10T20:09:53Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `12` |
| Total wall clock (s) | `743` |
| Total agents spawned | `1` |
| Total MCP calls | `0` |
| Phases using parallelism | `1` |
| Primary tier agent calls | `1` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `0` |
| Phases skipped | `none` |
- CI duration: 23s (run 48636442752, 2026-12-10T20:10:03Z)
- Merged: PR #15 (2026-12-10T20:09:53Z)
