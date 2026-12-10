---
title: "Build Log - 0000006-java-spring-versions"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000006-java-spring-versions

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000006-java-spring-versions` |
| Pipeline start | `2026-12-10T13:54:45Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-10T13:54:45Z` |
| End | `2026-12-10T13:58:22Z` |
| Wall clock | `3` |
| Wall clock (s) | `217` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Baseline: clean clone at main plus record, pytest 26, jest 28, go test, phpunit 27, dotnet 36, all passed (2026-12-10T13:58:21Z)
- Backlog: leave 0000008. Spring 7 could send the headers, but this row does not need them (2026-12-10T13:58:21Z)
- Adoption mode: standard-iterative (src/ beside archive 0000005) (2026-12-10T13:58:21Z)
- P0 exchange (problem): Q: Who is the user? / A: A developer who wants two API versions in one Spring Boot codebase. Source: roadmap row 6. (2026-12-10T13:58:21Z)
- P0 exchange (contract): Q: Which contract? / A: The shared users contract from ADR-0001, with 400 INVALID_ID as in Go. Source: ADR-0001. (2026-12-10T13:58:21Z)
- P0 exchange (convention): Q: How do versions join? / A: A handler mapping reads vN from each controller package and sets the Spring version. Source: spike. (2026-12-10T13:58:21Z)
- P0 exchange (stack): Q: Which runtime? / A: Java 25 LTS, Spring Boot 4.2, Maven 3.10 through the wrapper. Source: discovery. (2026-12-10T13:58:21Z)
- P0 exchange (decomposition): Q: Does it fit the budget? / A: Size M, 2 points, inside the medium budget. Source: discovery coaching. (2026-12-10T13:58:21Z)
- P0 exchange (scope): Q: What is out? / A: Auth, rate limiting, writes, persistence, header versioning, OpenAPI UI, Actuator. Source: ADR-0004. (2026-12-10T13:58:21Z)
- P0 exchange (nfr): Q: Targets? / A: p95 under 50 ms locally, 90% line coverage, no known vulnerable dependency. Source: 0000005 precedent. (2026-12-10T13:58:21Z)
- P0 exchange (security): Q: Auth and data? / A: No auth per ADR-0004. Synthetic public data, no PII. (2026-12-10T13:58:21Z)
- P0 exchange (risks): Q: Main risks? / A: The handler mapping relies on Spring internals (medium, medium). Version aliases such as v1.0 (high, low). (2026-12-10T13:58:21Z)
- Scope Lock (happy path): A client fetches user 1 on v1 and v2 and gets the shape for each version [source: agent] (2026-12-10T13:58:22Z)
- Scope Lock (first-run path): The app starts with two seeded users and needs no set-up beyond the Maven build [source: agent] (2026-12-10T13:58:22Z)
- Scope Lock (error path): An unknown id returns 404 USER_NOT_FOUND, a bad id 400, an unknown version 404 [source: agent] (2026-12-10T13:58:22Z)
- Scope Lock (cross-session continuity): not applicable, the service holds no changing state [source: agent] (2026-12-10T13:58:22Z)
- Scope Lock complete. All four scenario paths captured. (2026-12-10T13:58:22Z)
- Design confirmed: agent (2026-12-10T13:58:22Z)
- Complete: P0 (2026-12-10T13:58:22Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-10T13:58:22Z` |
| End | `2026-12-10T13:59:45Z` |
| Wall clock | `1` |
| Wall clock (s) | `83` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Version: spring-boot-starter-parent 4.2.0 latest at Maven Central (2026-12-10T13:59:44Z)
- Version: JaCoCo 0.8.16 latest at Maven Central (2026-12-10T13:59:44Z)
- Version: Maven 3.10.2 through maven-wrapper-plugin 3.3.4 latest at Maven Central (2026-12-10T13:59:44Z)
- Version: OpenJDK 25.0.5.1, the current LTS release, from the apt mirror (2026-12-10T13:59:44Z)
- Audit: not applicable at P1. CI runs OSV-Scanner, because the host cannot reach api.osv.dev (2026-12-10T13:59:44Z)
- Complete: P1 (2026-12-10T13:59:45Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-10T13:59:45Z` |
| End | `2026-12-10T14:07:28Z` |
| Wall clock | `7` |
| Wall clock (s) | `463` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `2` |
| MCP calls | `0` |
| Parallel task batches | `2` |
| Notes | `none` |
- RED: U1 (2026-12-10T14:00:52Z)
- GREEN: U1 (2026-12-10T14:01:13Z)
- Tests run: REQ-003: src/test/java/apiversions/users, 18 passed. The JaCoCo gate waits for the controllers at 25 of 35 lines (2026-12-10T14:01:13Z)
- Deviation: the baseline runs the wrapper with JAVA_HOME unset, because the session sets JAVA_HOME to JDK 21. The PATH java is JDK 25 (2026-12-10T14:01:13Z)
- Done: U1 (code, inline, none, 2026-12-10T14:01:13Z)
- RED: U2 (2026-12-10T14:01:52Z)
- GREEN: U2 (2026-12-10T14:02:05Z)
- Tests run: REQ-001: src/test/java/apiversions/versions/V1Test.java, src/test/java/apiversions/users (2026-12-10T14:02:05Z)
- Done: U2 (code, inline, none, 2026-12-10T14:02:05Z)
- RED: U3 (2026-12-10T14:02:24Z)
- GREEN: U3 (2026-12-10T14:02:41Z)
- Tests run: REQ-002: src/test/java/apiversions/versions/V2Test.java, mvnw verify passed the JaCoCo gate (2026-12-10T14:02:41Z)
- Done: U3 (code, inline, none, 2026-12-10T14:02:41Z)
- RED: U6 (2026-12-10T14:03:33Z)
- GREEN: U6 (2026-12-10T14:03:53Z)
- Deviation: U6 adds tests over finished code, so its RED marker records no failing run (2026-12-10T14:03:53Z)
- Tests run: REQ-003: ConventionTest.java, system/LiveServerTest.java, 38 passed, p95 5.75 ms, 51 of 53 lines covered (2026-12-10T14:03:53Z)
- Done: U6 (test, inline, none, 2026-12-10T14:03:53Z)
- Self-correction: a bare pom.xml scan saw the starters with no version and checked nothing. The scan job now reads a resolved CycloneDX SBOM with a 10-component guard (2026-12-10T14:06:41Z)
- Done: U4 (config, cheaper, low, 2026-12-10T14:06:41Z)
- Version: actions/setup-java v6.3.0, google/osv-scanner-action v2.7.1, cyclonedx-maven-plugin 2.9.3, each the latest release (2026-12-10T14:06:41Z)
- RED: U5 (2026-12-10T14:06:41Z)
- GREEN: U5 (2026-12-10T14:06:42Z)
- Done: U5 (docs, primary, high, 2026-12-10T14:06:42Z)
- Tests run: full suite: 178 passed, 0 failed (pytest 26, jest 28, go 23, phpunit 27, dotnet 36, java 38) (2026-12-10T14:07:28Z)
- Complete: P2 (2026-12-10T14:07:28Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-10T14:07:28Z` |
| End | `2026-12-10T14:17:03Z` |
| Wall clock | `9` |
| Wall clock (s) | `575` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `2` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Library audit: pass, the Java prefer and avoid list holds no avoided library (2026-12-10T14:08:20Z)
- Semantic correctness: 9 of 9 criteria map to tests tagged Covers REQ-nnn AC-n (2026-12-10T14:08:20Z)
- Live check: 8 of 9 criteria verified on Tomcat with a temporary v3. REQ-003 AC-3 is not-verifiable live (2026-12-10T14:08:20Z)
- Archetype gates: none installed, exit 0 (2026-12-10T14:08:20Z)
- Library audit note: the Java list marks Maven acceptable and prefers Gradle. ADR-0015 keeps Maven. The live test no longer prints to System.out (2026-12-10T14:08:30Z)
- Docs edit pass: 1 cycle, 6 fixes, prose-check and docs-check exit 0 (2026-12-10T14:09:04Z)
- Tests run: clean clone at 4816d6d: 178 passed, 0 failed. No new or inherited failing suite (2026-12-10T14:09:20Z)
- Security review: critical 0, high 0, medium 3, low 7. Risk register gains R-006 and R-007 (2026-12-10T14:17:03Z)
- Tests run: clean clone at c9aee15: 178 passed, 0 failed. No new or inherited failing suite (2026-12-10T14:17:03Z)
- Accepted: 8 of 9 criteria verified, 1 not-verifiable with a reason, no open critical or high finding (2026-12-10T14:17:03Z)
- Complete: P3 (2026-12-10T14:17:03Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-10T14:17:03Z` |
| End | `2026-12-10T14:18:46Z` |
| Wall clock | `1` |
| Wall clock (s) | `103` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 3 (SBOM scan, bean names and mapped versions, System.out in a test) (2026-12-10T14:17:30Z)
- Complete: P4 (2026-12-10T14:17:30Z)

- P4 closed: 2026-12-10T14:18:46Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `24` |
| Total wall clock (s) | `1441` |
| Total agents spawned | `4` |
| Total MCP calls | `0` |
| Phases using parallelism | `2` |
| Primary tier agent calls | `4` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `3` |
| Phases skipped | `none` |
- CI duration: 30s (run 48566061743, 2026-12-10T14:18:55Z)
- Merged: PR #7 (2026-12-10T14:18:46Z)
