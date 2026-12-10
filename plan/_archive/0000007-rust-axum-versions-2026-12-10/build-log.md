---
title: "Build Log - 0000007-rust-axum-versions"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000007-rust-axum-versions

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000007-rust-axum-versions` |
| Pipeline start | `2026-12-10T14:19:03Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-10T14:19:03Z` |
| End | `2026-12-10T14:21:25Z` |
| Wall clock | `2` |
| Wall clock (s) | `142` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Baseline: clean clone at main plus record, 178 passed across six components, 0 failed (2026-12-10T14:21:22Z)
- Backlog: leave 0000008. axum has no version headers built in, and this row does not need them (2026-12-10T14:21:22Z)
- Adoption mode: standard-iterative (src/ beside archive 0000006) (2026-12-10T14:21:22Z)
- P0 exchange (problem): Q: Who is the user? / A: A developer who wants two API versions in one axum codebase. Source: roadmap row 7. (2026-12-10T14:21:22Z)
- P0 exchange (contract): Q: Which contract? / A: The shared users contract from ADR-0001, with 400 INVALID_ID. Source: ADR-0001. (2026-12-10T14:21:22Z)
- P0 exchange (convention): Q: How do versions join? / A: A build script finds src/versions/vN.rs files, each with an ApiVersion type. Source: spike. (2026-12-10T14:21:22Z)
- P0 exchange (stack): Q: Which runtime? / A: Rust 1.100 stable, axum 0.8.9, tokio 1.54. Source: discovery. (2026-12-10T14:21:22Z)
- P0 exchange (decomposition): Q: Does it fit the budget? / A: Size M, 2 points, inside the medium budget. Source: discovery coaching. (2026-12-10T14:21:22Z)
- P0 exchange (scope): Q: What is out? / A: Auth, rate limiting, writes, persistence, header versioning, OpenAPI UI. Source: ADR-0004. (2026-12-10T14:21:22Z)
- P0 exchange (nfr): Q: Targets? / A: p95 under 50 ms locally, 90% line coverage, no known vulnerable dependency. Source: 0000006 precedent. (2026-12-10T14:21:22Z)
- P0 exchange (security): Q: Auth and data? / A: No auth per ADR-0004. Synthetic public data, no PII. (2026-12-10T14:21:22Z)
- P0 exchange (risks): Q: Main risks? / A: The build script skips a badly named file (medium, low). A missing Version type fails the build (medium, low). (2026-12-10T14:21:22Z)
- Scope Lock (happy path): A client fetches user 1 on v1 and v2 and gets the shape for each version [source: agent] (2026-12-10T14:21:22Z)
- Scope Lock (first-run path): The app starts with two seeded users and needs no set-up beyond cargo run [source: agent] (2026-12-10T14:21:23Z)
- Scope Lock (error path): An unknown id returns 404 USER_NOT_FOUND, a bad id 400, an unknown version 404 [source: agent] (2026-12-10T14:21:23Z)
- Scope Lock (cross-session continuity): not applicable, the service holds no changing state [source: agent] (2026-12-10T14:21:23Z)
- Scope Lock complete. All four scenario paths captured. (2026-12-10T14:21:23Z)
- Design confirmed: agent (2026-12-10T14:21:23Z)
- Complete: P0 (2026-12-10T14:21:25Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-10T14:21:25Z` |
| End | `2026-12-10T17:46:15Z` |
| Wall clock | `204` |
| Wall clock (s) | `12290` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P1 (2026-12-10T17:46:15Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-10T17:46:15Z` |
| End | `2026-12-10T17:53:55Z` |
| Wall clock | `7` |
| Wall clock (s) | `460` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `2` |
| MCP calls | `0` |
| Parallel task batches | `2` |
| Notes | `none` |
- RED: U1 (2026-12-10T17:47:41Z)
- GREEN: U1 (2026-12-10T17:47:56Z)
- Tests run: REQ-003: src/users/tests.rs, 6 passed. cargo clippy with -D warnings is clean (2026-12-10T17:47:57Z)
- Done: U1 (code, inline, none, 2026-12-10T17:47:57Z)
- RED: U2 (2026-12-10T17:48:18Z)
- GREEN: U2 (2026-12-10T17:48:25Z)
- Tests run: REQ-001: tests/v1.rs, 4 passed (2026-12-10T17:48:25Z)
- Done: U2 (code, inline, none, 2026-12-10T17:48:25Z)
- RED: U3 (2026-12-10T17:48:36Z)
- GREEN: U3 (2026-12-10T17:48:37Z)
- Tests run: REQ-002: tests/v2.rs, 3 passed (2026-12-10T17:48:37Z)
- Done: U3 (code, inline, none, 2026-12-10T17:48:37Z)
- RED: U6 (2026-12-10T17:50:32Z)
- Rework: REQ-003 (U1): the coverage gate read 89.89%, so serve and listen_addr moved from main.rs into the library (2026-12-10T17:50:32Z)
- Deviation: U6 adds tests over finished code. Its first run failed to compile without the tokio io-util feature (2026-12-10T17:50:32Z)
- GREEN: U6 (2026-12-10T17:50:38Z)
- Tests run: REQ-003: tests/convention.rs, tests/live_server.rs, 22 passed in the crate, line coverage 92.63%, gate 90% (2026-12-10T17:50:38Z)
- Done: U6 (test, inline, none, 2026-12-10T17:50:38Z)
- Done: U4 (config, cheaper, low, 2026-12-10T17:50:38Z)
- Version: dtolnay/rust-toolchain v1, taiki-e/install-action v2.90.19, Swatinem/rust-cache v2.9.3, each checked with git ls-remote (2026-12-10T17:50:38Z)
- RED: U5 (2026-12-10T17:51:25Z)
- GREEN: U5 (2026-12-10T17:51:26Z)
- Done: U5 (docs, primary, high, 2026-12-10T17:51:26Z)
- Tests run: full suite: 200 passed, 0 failed (pytest 26, jest 28, go 23, phpunit 27, dotnet 36, java 38, rust 22) (2026-12-10T17:53:55Z)
- Complete: P2 (2026-12-10T17:53:55Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-10T17:53:55Z` |
| End | `2026-12-10T18:07:42Z` |
| Wall clock | `13` |
| Wall clock (s) | `827` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `2` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Library audit: pass, the Rust prefer and avoid list holds no entries yet (2026-12-10T17:55:35Z)
- Semantic correctness: 9 of 9 criteria map to tests tagged Covers REQ-nnn AC-n (2026-12-10T17:55:35Z)
- Lint: cargo fmt --check and cargo clippy with -D warnings pass (2026-12-10T17:55:35Z)
- Live check: 8 of 9 criteria verified with a temporary v3.rs. REQ-003 AC-3 is not-verifiable live. p95 2.09 ms (2026-12-10T17:55:36Z)
- Archetype gates: none installed, exit 0 (2026-12-10T17:55:36Z)
- Docs edit pass: 2 cycles, 10 fixes, prose-check and docs-check exit 0 (2026-12-10T17:55:50Z)
- Rework: REQ-001 (U1): security S-006, a non-UTF-8 id got a plain-text 400. respond now maps the path rejection to INVALID_ID (2026-12-10T18:02:55Z)
- Tests run: REQ-001, REQ-002: crate suite 24 passed, line coverage 93.27%, clippy clean (2026-12-10T18:02:55Z)
- Security review: critical 0, high 0, medium 3, low 9. S-006 fixed. Risk register gains R-006 to R-008 (2026-12-10T18:07:42Z)
- Tests run: clean clone at 06301a8: 202 passed, 0 failed. No new or inherited failing suite (2026-12-10T18:07:42Z)
- Accepted: 8 of 9 criteria verified, 1 not-verifiable with a reason, no open critical or high finding (2026-12-10T18:07:42Z)
- Complete: P3 (2026-12-10T18:07:42Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-10T18:07:42Z` |
| End | `2026-12-10T18:09:48Z` |
| Wall clock | `2` |
| Wall clock (s) | `126` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 4 (coverage gate, tokio io-util feature, security S-006, stale clean clone) (2026-12-10T18:08:05Z)
- Complete: P4 (2026-12-10T18:08:05Z)

- P4 closed: 2026-12-10T18:09:48Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `230` |
| Total wall clock (s) | `13845` |
| Total agents spawned | `4` |
| Total MCP calls | `0` |
| Phases using parallelism | `2` |
| Primary tier agent calls | `4` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `4` |
| Phases skipped | `none` |
- CI duration: 56s (run 48612644352, 2026-12-10T18:09:56Z)
- Merged: PR #8 (2026-12-10T18:09:48Z)
