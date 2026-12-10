# Build report - 0000001-python-fastapi-versions

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 121 | 0 |
| P1 Plan | 2 | primary | 2 | 136 | 1 |
| P2 Implement | 5 | primary | 4 | 276 | 2 |
| P3 Validate and Accept | 2 | primary | 2 | 155 | 1 |
| P4 Ship | 0 | primary | 0 | 22 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000001-python-fastapi-versions

## Parallelism

- P1: 2 subagents in 1 batch (requirements, and scope with risks and glossary).
- P2: 5 subagents in 2 batches (v1, v2, and CI in batch 2. Tests and docs in batch 3).
- P3: 2 subagents in 1 batch (security review, docs edit pass).
- Sequential: P2 unit U1 ran inline, because every later unit imports its factory and service.

## Self-corrections

- REQ-003 (U1): a unit test read `.path` from included-router wrappers. Avoidable with a first run after v1 mounted.
- REQ-002 (U3): `mypy` rejected snake_case keywords on the aliased model. Avoidable with `mypy` in the P2 cycle.
- REQ-003 (U1): `mypy` rejected the narrow exception handler type. Avoidable with `mypy` in the P2 cycle.
- P3 review: `fullmatch` for version names and the v2 404 response. Not avoidable without a review in P2.

## Improvements

- P0: check for a `main` branch on `origin` in the pre-flight and stop at once if it is missing.
- P2: run `ruff` and `mypy` in each TDD cycle, and add both to CI.
- P3: add `pip-audit` to the CI job.

## Stops

- P4 Blocked: `origin` held no `main` branch. The human approved creating it. A `git push` created it in the next session.
- Rework lines: 3, listed under Self-corrections.

## Inherited failures

Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 2 (REQ-003) | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | inline | 1 | 2 |
| code | primary | 2 | 1 |
| config | cheaper | 1 | 0 |
| docs | primary | 1 | 0 |
| test | primary | 1 | 0 |
