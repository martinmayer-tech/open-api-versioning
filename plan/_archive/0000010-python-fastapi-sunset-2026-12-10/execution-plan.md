# Execution Plan - FastAPI sunset headers

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000010-python-fastapi-sunset
**Version:** 0.8.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-v1-retirement-headers.md](requirements/req-001-v1-retirement-headers.md) | Every v1 response carries both retirement headers |
| [req-002-retirement-by-convention.md](requirements/req-002-retirement-by-convention.md) | A version package declares `RETIREMENT`, and the app adds its headers |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Read latency on the local host | p95 under 50 ms | The existing live server test |
| NFR-002 | Quality | Line coverage of `app/` | 90% or more | pytest-cov |

## API Summary

The full contract is in `src/python-fastapi-versions/docs/openapi-spec.yaml`. No endpoint changes. v1 responses gain two headers.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /api/v1/users/{id} | Read a user in the v1 shape, with retirement headers | REQ-001 |

## Data Model Summary

No change. The full schema is in `src/python-fastapi-versions/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| User | python-fastapi-versions | id, given_name, family_name | none |

## Component Interactions

```mermaid
flowchart LR
    C[Client] -->|GET /api/v1| M[Retirement middleware]
    M --> V1[app.api.v1 router]
    F[create_app] -->|reads RETIREMENT| P[app.api.v1 package]
    F -->|registers prefix and headers| M
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test file | `tests/unit/test_lifecycle.py`, `tests/api/test_retirement.py` | U1 |
| Public interface change | `discover_versions()` now yields a third item. `tests/unit/test_app_factory.py` unpacks it | U1 |
| Header change on v1 | `tests/api/test_v1.py` and `tests/system/test_live_server.py` check bodies, not headers. none found | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/python-fastapi-versions/app/core/lifecycle.py` | new | U1 |
| `src/python-fastapi-versions/app/main.py` | 4b61509 | U1 |
| `src/python-fastapi-versions/app/api/v1/__init__.py` | 4b61509 | U2 |
| `src/python-fastapi-versions/README.md` | 4b61509 | U3 |
| `src/python-fastapi-versions/component.yml` | 4b61509 | U3 |
| `src/python-fastapi-versions/docs/interface-contract.md` | 4b61509 | U3 |
| `src/python-fastapi-versions/docs/openapi-spec.yaml` | 4b61509 | U3 |
| `product.yml` | 31e5914 | U3 |
| `docs/api-index.md` | 31e5914 | U3 |

## Concurrency plan

Units: U1 `Retirement` type and middleware. U2 v1 declaration. U3 living docs.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `app/core/lifecycle.py`, `app/main.py`, `tests/unit/test_lifecycle.py`, `tests/api/test_retirement.py` | 1 | U2 needs the type and the middleware | build:.venv |
| U2 | U1 | `app/api/v1/__init__.py`, `tests/api/test_v1.py`, `tests/system/test_live_server.py` | 2 | none | build:.venv |
| U3 | U1 | `src/python-fastapi-versions/README.md`, `src/python-fastapi-versions/docs/`, `src/python-fastapi-versions/component.yml`, `docs/api-index.md` | 2 | none | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | PyPI stays reachable from the build host and CI | No install, no tests |

## Open Questions

None.
