# Build report - 0000026-go-security

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 164 | 0 |
| P1 Plan | 0 | primary | 0 | 51 | 0 |
| P2 Implement | 0 | primary | 7 | 423 | 0 |
| P3 Validate and Accept | 1 | primary | 1 | 119 | 1 |
| P4 Ship | 0 | primary | 0 | 1 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000026-go-security

**Run speed:** standard

## Parallelism

- P0 and P1: no subagent. The agent wrote the artifacts from the 0000024 shape.
- P2: no subagent. U1 to U4 ran in order, because they share the Go build cache and the docs unit follows the code.
- P3: 1 subagent (docs edit pass). The reports ran beside it.

## Self-corrections

- U2 RED: the binary test hung on the old server, which listened on `0.0.0.0`. Avoidable. A test that starts a process needs a timeout from the start.

## Improvements

- P2: give every test that starts a process a context timeout before its first run.
- P2: keep version numbers out of repo-level docs. The docs check flags them as history markers.

## Stops

- Stops: none.

## Inherited failures

- Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 0 | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | inline | 3 | 0 |
| content | inline | 1 | 0 |
