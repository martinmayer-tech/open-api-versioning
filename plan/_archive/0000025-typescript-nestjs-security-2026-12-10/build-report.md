# Build report - 0000025-typescript-nestjs-security

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 176 | 0 |
| P1 Plan | 0 | primary | 1 | 68 | 0 |
| P2 Implement | 0 | primary | 4 | 241 | 0 |
| P3 Validate and Accept | 1 | primary | 2 | 126 | 1 |
| P4 Ship | 0 | primary | 0 | 6 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000025-typescript-nestjs-security

**Run speed:** standard

## Parallelism

- P0 and P1: no subagent. The agent wrote the artifacts from the 0000024 shape.
- P2: no subagent. U1 to U3 ran in order, because they share one `node_modules` and the docs unit follows the code.
- P3: 1 subagent (docs edit pass). The reports ran beside it.

## Self-corrections

- None.

## Improvements

- P1: create `plan/current/requirements/` before the first requirement write.
- P2: run the RED marker from the repo root. A run from the component folder logged nothing.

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
| code | inline | 2 | 0 |
| content | inline | 1 | 0 |
