# Build report - 0000024-python-fastapi-security

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 4 | 249 | 0 |
| P1 Plan | 0 | primary | 1 | 70 | 0 |
| P2 Implement | 0 | primary | 6 | 368 | 0 |
| P3 Validate and Accept | 1 | primary | 1 | 105 | 1 |
| P4 Ship | 0 | primary | 0 | 16 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000024-python-fastapi-security

**Run speed:** standard

## Parallelism

- P0 and P1: no subagent. The sunset generator did not fit, so the agent wrote the artifacts directly.
- P2: no subagent. U1 to U4 ran in order, because they share one venv and the docs unit follows the code.
- P3: 1 subagent (docs edit pass). The live checks ran beside the clean clone suite.

## Self-corrections

- None.

## Improvements

- P0: write a generator for the security rows, since rows 16 to 21 share the artifact shape.
- P2: run `docs-check.mjs ship` after the docs commit, not before it. A run before the commit missed 3 triggered docs.
- P2: generate locks on the CI Python version. The first lock pass used Python 3.13 and needed a rerun on 3.12.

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
