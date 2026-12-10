# Build report - 0000002-typescript-nestjs-versions

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 65 | 0 |
| P1 Plan | 2 | primary | 1 | 75 | 1 |
| P2 Implement | 6 | primary | 4 | 252 | 3 |
| P3 Validate and Accept | 2 | primary | 2 | 135 | 1 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000002-typescript-nestjs-versions

## Parallelism

- P1: 2 subagents in 1 batch (requirements, and scope with risks and glossary).
- P2: 6 subagents in 3 batches (core, then v1, v2, and CI, then tests and docs).
- P3: 2 subagents in 1 batch (security review, docs edit pass).
- Sequential: P2 unit U1 ran alone, because every later unit imports its core module and loader.

## Self-corrections

- P3 review: a CI audit step and a Node `engines` field. Avoidable with an audit step in the U4 CI template.

## Improvements

- P2: copy the CI audit step into each new prototype's workflow from the start.
- P3: tell the docs edit subagent to check claims against the test files, not only `src/`. It removed a true latency claim.

## Stops

- Stops: none.
- Rework lines: none.

## Inherited failures

- `pack-tests`: 3 tests fail on `main` (backlog 0000009). The human approved the same departure for PR #1.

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
| code | primary | 3 | 0 |
| config | cheaper | 1 | 0 |
| docs | primary | 1 | 0 |
| test | primary | 1 | 0 |
