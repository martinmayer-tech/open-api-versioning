# Build Report - 0000036-python-fastapi-improvement

**Run speed:** fast

## Parallelism

- P0 and P1: no subagent. The baseline ran in the background.
- P2: U1 and U2 ran as 2 parallel subagents with disjoint files. U3 ran as a third subagent, and U4 ran inline while U3 worked.
- P3: 2 parallel subagents, a security reviewer and the docs edit pass. The full suite ran in the background beside them.

## Self-corrections

- P2: the metrics block went stale, because the refactor moved the cited lines in `app/main.py`. Not avoidable inside this row, because the metrics component owns `evidence.json`.
- P3: `pyproject.toml` kept 0.3.0 after the manifest moved to 0.4.0. Avoidable. A test that ties the three version fields together should have come with REQ-004.
- P3: the security review found a duplicate `Host` gap, a WebSocket gap, and a skipped folder with no `__init__.py`. Partly avoidable. The host rule tests tried single headers only.
- P3: the clean clone found that CI has no package metadata, so the version test failed there. Avoidable. A local venv with an old editable install hid it.

## Improvements

- P1: when a requirement reads package metadata, check how CI installs the package.
- P2: run each unit's tests in a fresh venv, not one that holds an editable install.
- P3: keep the clean-clone run early in P3, since it found the only CI-breaking defect.

## Stops

- Stops: none.
- Rework: REQ-002 (U4): stale FastAPI ranges in `evidence.json`.
- Rework: REQ-004 (U2): the package version mismatch.
- Rework: REQ-001 (U1): duplicate `Host` and WebSocket gaps from the P3 review.
- Rework: REQ-002 (U1): the skipped folder with no `__init__.py`.
- Rework: REQ-004 (U1): no package metadata in CI.

## Inherited failures

- Inherited failures: none.
