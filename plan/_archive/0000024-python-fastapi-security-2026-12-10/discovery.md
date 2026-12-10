---
title: "Discovery - 0000024-python-fastapi-security"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000024-python-fastapi-security

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/python-fastapi-versions` exists, and the run changes it |
| Git pre-flight | `claude/zealous-feynman-l3fomx` starts at origin/main (PR #17) plus the security extension commits |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.14.0`. The component version is `0.2.0`.
- Source: backlog 0000017 lists 7 open findings from the 0000001 security review.
- Constraining ADRs: ADR-0004 (no auth), ADR-0020 (OSV-Scanner audit), ADR-0029 (the shared hardening baseline).
- Each finding still holds on `main`:
  - S-002: `requirements.lock` pins versions with no hashes. CI runs a plain `pip install -r`.
  - S-004: the one lock mixes runtime and test packages, such as `pytest` and `coverage`.
  - S-005: the workflow uses `ubuntu-latest` and the runner `python3` with no version check.
  - S-006: the workflow has no `concurrency` group and no dependency audit.
  - S-007: `create_app()` keeps the FastAPI defaults, so `/docs`, `/redoc`, and `/openapi.json` answer.
  - S-008: `id: int` in both version routers takes 0, negative, and very large integers. The 422 body echoes the input.
  - S-009: the README starts uvicorn with `--reload`. No code stops a start on a non-loopback address.
- The editable install `pip install --no-deps -e .` builds the package with setuptools fetched outside any lock. The tests need no install, because `pyproject.toml` sets `pythonpath = ["."]`.
- A spike with pip-tools 7.7.0 produced hashed runtime (14 packages) and dev (24 packages) locks at the current versions. `pip-audit` found no known vulnerability in them.
- Baseline: pending.
