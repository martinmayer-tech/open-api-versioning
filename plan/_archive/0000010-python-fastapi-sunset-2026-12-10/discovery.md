---
title: "Discovery - 0000010-python-fastapi-sunset"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000010-python-fastapi-sunset

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/python-fastapi-versions` exists, and the run changes it |
| Git pre-flight | `claude/zealous-feynman-l3fomx` starts at origin/main (PR #9) plus the roadmap commit |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.7.0`. The component version is `0.1.0`.
- Source: backlog 0000008 asks each prototype to mark a retiring version with `Deprecation` and `Sunset` headers.
- Constraining ADRs: ADR-0002 (package convention), ADR-0004 (no auth), ADR-0021 (the shared header values and the per-row split).
- The component runs FastAPI 0.166.0 on Starlette 1.10.0 and Python 3.13.
- FastAPI's `deprecated=True` marks a route in the OpenAPI document only. It sends no header.
- `create_app()` already finds each `app.api.vN` package. It can also read a `RETIREMENT` value from the package.
- A route dependency cannot add headers to the 404 handler response or to a 422 validation error. An HTTP middleware sees every response.
- The v1 id route returns 422 for a non-integer id, as ADR-0002 records. This run keeps that status.
- Baseline: 202 tests passed, 0 failed, in a clean clone.
