---
title: "Build Log - 0000036-python-fastapi-improvement"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000036-python-fastapi-improvement

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000036-python-fastapi-improvement` |
| Pipeline start | `2026-12-20T19:39:39Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `fast` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-20T19:39:39Z` |
| End | `2026-12-20T19:41:11Z` |
| Wall clock | `1` |
| Wall clock (s) | `92` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Backlog pickup: 0000044 pulled in. 0000045, 0000046, and 0000048 to 0000051 left for later rows.
- P0 exchange (discovery): Q: warn or fail on a misnamed version package? / A: fail at start-up and name the package. Nobody reads a log warning at start-up, and the north star asks for a guard that fails loudly. Source: ADR-0037 guard kinds.
- P0 exchange (evidence): Q: does this row update `evidence.json` for the new guard? / A: no. The metrics component owns it, so row 31 refreshes it. Source: CLAUDE.md hard limit 5.
- P0 exchange (CORS): Q: does a browser path bypass the host rule? / A: no. The app adds no CORS middleware. Source: discovery and the Laravel build report.
- P0 exchange (static checks): Q: which checks join CI? / A: ruff and mypy, pinned with hashes in the dev lock. Source: ADR-0038.
- Scope Lock (happy path): a loopback v1 request gets 200 with retirement headers and nosniff [source: agent]
- Scope Lock (first-run path): start-up mounts v1 and v2 and refuses any other package [source: agent]
- Scope Lock (error path): a foreign host gets a JSON 400, and a route error keeps nosniff [source: agent]
- Scope Lock (cross-session continuity): no state, and each fix commits with its test [source: agent]
- Scope Lock complete. All four scenario paths captured.
- Design confirmed: agent (2026-12-20T19:41:11Z)
- Run speed: fast (2026-12-20T19:41:11Z)
- Complete: P0 (2026-12-20T19:41:11Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-20T19:41:11Z` |
| End | `2026-12-20T19:42:34Z` |
| Wall clock | `1` |
| Wall clock (s) | `83` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P1 (2026-12-20T19:42:34Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-20T19:42:34Z` |
| End | `2026-12-20T19:55:03Z` |
| Wall clock | `12` |
| Wall clock (s) | `749` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `3` |
| MCP calls | `0` |
| Parallel task batches | `3` |
| Notes | `none` |
- RED: U2 (2026-12-20T19:43:22Z)
- RED: U1 (2026-12-20T19:44:30Z)
- GREEN: U2 (2026-12-20T19:44:46Z)
- Done: U2 (code, primary, medium, 2026-12-20T19:45:02Z)
- GREEN: U1 (2026-12-20T19:45:30Z)
- RED: U1 (2026-12-20T19:46:13Z)
- GREEN: U1 (2026-12-20T19:46:42Z)
- RED: U1 (2026-12-20T19:47:26Z)
- GREEN: U1 (2026-12-20T19:47:49Z)
- Done: U1 (code, primary, medium, 2026-12-20T19:49:03Z)
- RED: U3 (2026-12-20T19:51:24Z)
- GREEN: U3 (2026-12-20T19:51:52Z)
- Done: U3 (code, primary, medium, 2026-12-20T19:52:01Z)
- RED: U4 (2026-12-20T19:52:22Z)
- GREEN: U4 (2026-12-20T19:53:35Z)
- Done: U4 (content, inline, none, 2026-12-20T19:53:35Z)
- Rework: REQ-002 (U4): the refactor left stale FastAPI ranges in evidence.json, so the block shows a provisional figure (2026-12-20T19:53:35Z)
- Tests run: full suite: all eight suites passed, FastAPI 124, 0 failed (2026-12-20T19:54:56Z)
- Complete: P2 (2026-12-20T19:55:03Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-20T19:55:03Z` |
| End | `2026-12-20T20:04:53Z` |
| Wall clock | `9` |
| Wall clock (s) | `590` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `2` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Rework: REQ-004 (U2): pyproject.toml kept 0.3.0 while component.yml and the spec moved to 0.4.0 (2026-12-20T19:56:05Z)
- Rework: REQ-001 (U1): P3 review, a duplicate Host header and a WebSocket scope bypassed the host rule (2026-12-20T20:02:04Z)
- Rework: REQ-002 (U1): P3 review, discovery skipped a vN folder with no __init__.py in silence (2026-12-20T20:02:09Z)
- Rework: REQ-004 (U1): the clean clone found that CI has no package metadata, so the version reads pyproject.toml first (2026-12-20T20:03:40Z)
- Tests run: clean clone of HEAD: FastAPI ruff, format, mypy, and 131 tests at 98.62%, metrics 59 passed, 0 failed (2026-12-20T20:04:34Z)
- Docs edit pass: 11 docs and the spec, 2 cycles, prose-check exit 0 (2026-12-20T20:04:53Z)
- Complete: P3 (2026-12-20T20:04:53Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-20T20:04:53Z` |
| End | `2026-12-20T20:07:12Z` |
| Wall clock | `2` |
| Wall clock (s) | `139` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 5 (2026-12-20T20:05:10Z)
- Complete: P4 (2026-12-20T20:05:10Z)

- P4 closed: 2026-12-20T20:07:12Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `27` |
| Total wall clock (s) | `1653` |
| Total agents spawned | `5` |
| Total MCP calls | `0` |
| Phases using parallelism | `2` |
| Primary tier agent calls | `5` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `5` |
| Phases skipped | `none` |
- CI duration: 13s (run 50673611608, 2026-12-20T20:07:20Z)
- Merged: PR #30 (2026-12-20T20:07:12Z)
