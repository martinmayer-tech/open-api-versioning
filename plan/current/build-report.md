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
