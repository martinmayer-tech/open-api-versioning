---
title: "Build Log - 0000031-version-separation-comparison"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000031-version-separation-comparison

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000031-version-separation-comparison` |
| Pipeline start | `2026-12-12T01:37:04Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-12T01:37:04Z` |
| End | `2026-12-12T01:39:39Z` |
| Wall clock | `2` |
| Wall clock (s) | `155` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |

- Adoption mode: standard-iterative (signal: 21 archived runs and seven prototypes in `src/`) (2026-12-12T01:39:12Z)
- Version: 0.22.0 (minor bump from 0.21.0) (2026-12-12T01:39:12Z)
- Backlog pickup: no open entries. (2026-12-12T01:39:12Z)
- Baseline: started 2026-12-12T01:37Z in a clean clone, output in the session scratchpad. (2026-12-12T01:39:12Z)
- P0 exchange (problem): Q: what does the run deliver? / A: a ranked comparison in `docs/` and a download [source: north star] (2026-12-12T01:39:12Z)
- P0 exchange (evidence): Q: how does the ranking rest on evidence? / A: a Node.js tool measures each prototype. `--check` fails on drift [source: good practice] (2026-12-12T01:39:12Z)
- P0 exchange (quality bar): Q: which tests prove a tool with no API? / A: unit tests per measure. System tests run the CLI on the repo [source: north star] (2026-12-12T01:39:12Z)
- P0 exchange (ranking method): Q: weights or rank sums? / A: rank sums with no weights [source: good practice] (2026-12-12T01:39:12Z)
- P0 exchange (scope): Q: do the prototypes change? / A: no. The tool only reads them [source: north star] (2026-12-12T01:39:12Z)
- Scope Lock (happy path): the maintainer runs the CLI and gets the metrics table and the ranking that the document holds [source: agent] (2026-12-12T01:39:12Z)
- Scope Lock (first-run path): a fresh clone needs only Node.js 22, with no install step [source: agent] (2026-12-12T01:39:12Z)
- Scope Lock (error path): a missing cited file or a stale document makes the CLI name the fault and exit 1 [source: agent] (2026-12-12T01:39:12Z)
- Scope Lock (cross-session continuity): the tool keeps no state, so an interruption leaves nothing to recover [source: agent] (2026-12-12T01:39:12Z)
- Scope Lock complete. All four scenario paths captured. (2026-12-12T01:39:12Z)
- Design confirmed: agent (2026-12-12T01:39:33Z)
- Complete: P0 (2026-12-12T01:39:39Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-12T01:39:39Z` |
| End | `2026-12-12T01:41:48Z` |
| Wall clock | `2` |
| Wall clock (s) | `129` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P1 (2026-12-12T01:41:48Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-12T01:41:48Z` |
| End | `2026-12-12T02:03:16Z` |
| Wall clock | `21` |
| Wall clock (s) | `1288` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `14` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- In progress: REQ-001 test-writer (2026-12-12T01:44:10Z)
- RED: REQ-001 (2026-12-12T01:47:05Z)
- Note: REQ-001 RED: node --test src/version-separation-metrics/test/measure.test.mjs exits 1, measure.mjs missing (2026-12-12T01:47:05Z)
- Done: REQ-001 test-writer (test, cheaper, high, 2026-12-12T01:47:05Z)
- In progress: REQ-001 implementer (2026-12-12T01:47:05Z)
- GREEN: REQ-001 (2026-12-12T01:48:24Z)
- Note: REQ-001 GREEN: node --test src/version-separation-metrics/test/measure.test.mjs exits 0, 33 passed, commit c53e8d6 (2026-12-12T01:48:24Z)
- Tests run: REQ-001: src/version-separation-metrics/test/measure.test.mjs (2026-12-12T01:48:24Z)
- Deviation: REQ-001 comment filter also skips `"""` lines, and the requirement names the source file rules (2026-12-12T01:48:24Z)
- Done: REQ-001 implementer (code, primary, high, 2026-12-12T01:48:24Z)
- In progress: REQ-001 refactor (2026-12-12T01:48:24Z)
- Baseline: the clean-clone suite of all seven prototypes exits 0. The mixed runner output has no totals line, so the agent wrote the file by hand (2026-12-12T01:49:22Z)
- Done: REQ-001 refactor (code, primary, high, 2026-12-12T01:49:22Z)
- In progress: REQ-001 improve cycle 1 (2026-12-12T01:49:22Z)
- Improve: REQ-001: cycle 1: wiring rows joined then split again: count cited rows in place (c07c668): suite pass (2026-12-12T01:50:21Z)
- Rework: REQ-001 (U1): the `#` marker hid Rust and PHP `#[` attribute lines from every measure (2026-12-12T01:50:21Z)
- In progress: REQ-001 rework test-writer and implementer (2026-12-12T01:50:21Z)
- RED: REQ-001-rework (2026-12-12T01:50:21Z)
- GREEN: REQ-001-rework (2026-12-12T01:51:10Z)
- Note: REQ-001-rework GREEN: rework, 34 passed, commit 395cba9. Rust wiring 148 to 150 and v2 module 26 to 28 (2026-12-12T01:51:10Z)
- Tests run: REQ-001: src/version-separation-metrics/test/measure.test.mjs (2026-12-12T01:51:10Z)
- Done: REQ-001 rework test-writer and implementer (code, primary, medium, 2026-12-12T01:51:10Z)
- Improve: REQ-001: cycle 2: not run, the rework reset the code under review and cycle 1 already landed (2026-12-12T01:51:10Z)
- In progress: REQ-002 test-writer (2026-12-12T01:51:10Z)
- RED: REQ-002 (2026-12-12T01:53:12Z)
- Note: REQ-002 RED: node --test rank.test.mjs cli.test.mjs exits 1, rank.mjs and cli.mjs missing (2026-12-12T01:53:12Z)
- Done: REQ-002 test-writer (test, cheaper, high, 2026-12-12T01:53:12Z)
- In progress: REQ-002 implementer (2026-12-12T01:53:12Z)
- GREEN: REQ-002 (2026-12-12T01:54:07Z)
- Note: REQ-002 GREEN: node --test rank.test.mjs cli.test.mjs exits 0, 13 passed, commit 4c25ed4 (2026-12-12T01:54:07Z)
- Tests run: REQ-002: test/rank.test.mjs, test/cli.test.mjs (2026-12-12T01:54:07Z)
- Done: REQ-002 implementer (code, primary, high, 2026-12-12T01:54:07Z)
- In progress: REQ-002 refactor (2026-12-12T01:54:07Z)
- Done: REQ-002 refactor (code, primary, high, 2026-12-12T01:55:19Z)
- Improve: REQ-002: cycle 1: one-caller id helper: inline the id tie-break (1272ac5): suite pass (2026-12-12T01:55:19Z)
- In progress: REQ-003 test-writer (2026-12-12T01:55:19Z)
- RED: REQ-003 (2026-12-12T01:57:20Z)
- Note: REQ-003 RED: node --test drift.test.mjs workflow.test.mjs exits 1, 12 failed (2026-12-12T01:57:20Z)
- Done: REQ-003 test-writer (test, cheaper, high, 2026-12-12T01:57:20Z)
- In progress: REQ-003 implementer (2026-12-12T01:57:20Z)
- GREEN: REQ-003 (2026-12-12T01:58:38Z)
- Note: REQ-003 GREEN: 58 passed, 1 failed, the req-002 AC-3 document test waits for the docs unit. Line coverage 99.55%, commit 812a7b7 (2026-12-12T01:58:38Z)
- Tests run: REQ-003: test/drift.test.mjs, test/workflow.test.mjs (2026-12-12T01:58:38Z)
- Deviation: REQ-003 the CI image ships Node 24, so the job checks for Node 22 or later and skips setup-node (2026-12-12T01:58:38Z)
- Done: REQ-003 implementer (code, primary, high, 2026-12-12T01:58:38Z)
- In progress: REQ-003 refactor (2026-12-12T01:58:38Z)
- In progress: U2 comparison document (2026-12-12T01:58:38Z)
- RED: U2-document (docs, 2026-12-12T01:59:29Z)
- GREEN: U2-document (docs, 2026-12-12T01:59:33Z)
- Done: U2-document (docs, inline, none, 2026-12-12T01:59:33Z)
- Done: REQ-003 refactor (code, primary, high, 2026-12-12T01:59:33Z)
- Improve: REQ-003: cycle 1: not run, the refactor split main into four helpers and the suite stays green (2026-12-12T01:59:33Z)
- Tests run: REQ-002: all 59 tool tests pass with the document in place (2026-12-12T01:59:33Z)
- Deviation: product.yml lacked the rust-axum-versions entry. The run adds it with the new component, and the baseline command gains the tool tests (2026-12-12T02:00:50Z)
- Full suite: started 2026-12-12T02:00:50Z in a clean clone, output in the session scratchpad
- RED: U4-living-docs (docs, 2026-12-12T02:00:58Z)
- GREEN: U4-living-docs (docs, 2026-12-12T02:00:59Z)
- Done: U4-living-docs (docs, inline, none, 2026-12-12T02:00:59Z)
- Tests run: full suite: 7 prototype suites and 59 tool tests passed, 0 failed (2026-12-12T02:03:16Z)
- Complete: P2 (2026-12-12T02:03:16Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-12T02:03:16Z` |
| End | `2026-12-12T02:07:01Z` |
| Wall clock | `3` |
| Wall clock (s) | `225` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Docs edit pass: 2 cycles, 4 docs changed (585968b), prose-check exit 0 (2026-12-12T02:06:46Z)
- Docs edit pass follow-up: the Guard rails section now cites each guard test, so the R-001 claim holds (2026-12-12T02:06:46Z)
- Complete: P3 (2026-12-12T02:07:01Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-12T02:07:01Z` |
| End | `2026-12-12T02:08:44Z` |
| Wall clock | `1` |
| Wall clock (s) | `103` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 1 (REQ-001 rework for attribute lines) (2026-12-12T02:07:15Z)
- Complete: P4 (2026-12-12T02:07:15Z)
- Version: product-version.mjs derived 0.9.0 from the component maximum, below main's 0.21.0, so the run keeps the design version 0.22.0 (2026-12-12T02:07:31Z)

- P4 closed: 2026-12-12T02:08:44Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `31` |
| Total wall clock (s) | `1900` |
| Total agents spawned | `16` |
| Total MCP calls | `0` |
| Phases using parallelism | `0` |
| Primary tier agent calls | `16` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `1` |
| Phases skipped | `none` |
- CI duration: 9s (run 48917266425, 2026-12-12T02:09:05Z)
- Merged: PR #26 (2026-12-12T02:08:44Z)
