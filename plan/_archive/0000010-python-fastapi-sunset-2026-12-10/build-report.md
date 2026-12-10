# Build report - 0000010-python-fastapi-sunset

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 3 | 190 | 0 |
| P1 Plan | 0 | primary | 0 | 57 | 0 |
| P2 Implement | 0 | primary | 2 | 155 | 0 |
| P3 Validate and Accept | 1 | primary | 2 | 151 | 1 |
| P4 Ship | 0 | primary | 0 | 16 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000010-python-fastapi-sunset

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 3 | 190 | 0 |
| P1 Plan | 0 | primary | 0 | 57 | 0 |
| P2 Implement | 0 | primary | 2 | 155 | 0 |
| P3 Validate and Accept | 1 | primary | 2 | 151 | 1 |
| P4 Ship | 0 | primary | 0 | 20 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000010-python-fastapi-sunset

**Run speed:** standard

## Parallelism

- P0 and P1: no subagent. The agent wrote the artifacts fresh, because no earlier run changed an existing component.
- P2: no subagent. U3 (docs) ran inline after U2 instead of beside it, because the docs change was small.
- P3: 1 subagent (docs edit pass). The clean clone suite ran beside it. The security review ran inline, because the change adds two static headers.
- Sequential: U1 ran alone, because U2 needs the type and the middleware.

## Self-corrections

- P2: `test_app_factory.py` unpacked the old two-item tuple from `discover_versions()`. Avoidable with a grep for each changed function's callers in the P1 test impact scan.

## Improvements

- P1: grep the tests for every caller of a function whose return shape changes.
- P3: give the docs edit pass the RFC meaning of each header in the brief.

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
| docs | inline | 1 | 0 |
