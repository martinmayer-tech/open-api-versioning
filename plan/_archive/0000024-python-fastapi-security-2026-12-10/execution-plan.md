# Execution Plan - FastAPI security findings

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000024-python-fastapi-security
**Version:** 0.15.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-reduced-surface.md](requirements/req-001-reduced-surface.md) | Docs routes off, id bounds, and `nosniff` |
| [req-002-loopback-launch.md](requirements/req-002-loopback-launch.md) | `python -m app` refuses a non-loopback `HOST` |
| [req-003-locked-audited-build.md](requirements/req-003-locked-audited-build.md) | Hashed, split locks and a hardened, scanned CI |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Read latency on the local host | p95 under 50 ms | The existing live server test |
| NFR-002 | Quality | Test coverage | 90% line coverage | pytest-cov |

## API Summary

The full contract is in `src/python-fastapi-versions/docs/openapi-spec.yaml`. The users routes keep their shape. The docs routes go, and ids outside 1 to 2147483647 get 422.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /api/v1/users/{id} | Read a user in the v1 shape | REQ-001 |
| GET | /api/v2/users/{id} | Read a user in the v2 shape | REQ-001 |

## Data Model Summary

No change. The full schema is in `src/python-fastapi-versions/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| User | python-fastapi-versions | id, given name, family name | none |

## Component Interactions

```mermaid
flowchart LR
    D[Developer] -->|python -m app| L[Launcher]
    L -->|loopback only| U[uvicorn]
    C[Client] --> U
    U --> N[nosniff middleware]
    N --> R[v1 and v2 routers]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| `/openapi.json` answers 404 | `tests/system/test_live_server.py:36` readiness probe | U1 |
| `/openapi.json` answers 404 | `tests/system/test_live_server.py:72` live schema test | U1 |
| Schema read in process | `tests/unit/test_app_factory.py:15` reads `app.openapi()`, still valid | U1 |
| Id bounds | none found | U1 |
| Lock split | none found | U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/python-fastapi-versions/app/main.py` | 23a40a4 | U1 |
| `src/python-fastapi-versions/app/api/v1/users.py` | 4b61509 | U1 |
| `src/python-fastapi-versions/app/api/v2/users.py` | 4b61509 | U1 |
| `src/python-fastapi-versions/tests/system/test_live_server.py` | 23a40a4 | U1 |
| `src/python-fastapi-versions/tests/api/test_hardening.py` | new | U1 |
| `src/python-fastapi-versions/app/__main__.py` | new | U2 |
| `src/python-fastapi-versions/tests/unit/test_launcher.py` | new | U2 |
| `src/python-fastapi-versions/tests/system/test_launcher_process.py` | new | U2 |
| `src/python-fastapi-versions/requirements.lock` | 4b61509 | U3 |
| `src/python-fastapi-versions/requirements-dev.lock` | new | U3 |
| `src/python-fastapi-versions/tests/unit/test_supply_chain.py` | new | U3 |
| `.github/workflows/python-fastapi-versions.yml` | 4b61509 | U3 |
| `product.yml` | bdf8136 | U3 |
| `src/python-fastapi-versions/README.md` | 23a40a4 | U4 |
| `src/python-fastapi-versions/component.yml` | 4a2609f | U4 |
| `src/python-fastapi-versions/pyproject.toml` | 23a40a4 | U4 |
| `src/python-fastapi-versions/docs/interface-contract.md` | 23a40a4 | U4 |
| `src/python-fastapi-versions/docs/openapi-spec.yaml` | 23a40a4 | U4 |
| `src/python-fastapi-versions/docs/dependencies.md` | 4b61509 | U4 |
| `src/python-fastapi-versions/docs/risk.md` | 4b61509 | U4 |
| `src/python-fastapi-versions/docs/scope.md` | 4a2609f | U4 |
| `src/python-fastapi-versions/docs/test-coverage.md` | 23a40a4 | U4 |

## Concurrency plan

Units: U1 (REQ-001 reduced surface), U2 (REQ-002 loopback launch), U3 (REQ-003 locked, audited build), U4 (living docs)

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `app/main.py`, both routers, API and live tests | 1 | One venv and one pytest run per batch | `.venv`, `.coverage` |
| U2 | U1 | `app/__main__.py`, launcher tests | 2 | Shares the venv and the live test port pool with U1 | `.venv`, `.coverage` |
| U3 | U2 | Both locks, the workflow, `product.yml`, supply-chain test | 3 | Rebuilds the venv that U1 and U2 use | `.venv`, lock files |
| U4 | U3 | `docs/`, component docs, README, `component.yml` | 4 | Documents the final state of U1 to U3 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | PyPI stays reachable from the build host and CI | No install, no tests |

## Open Questions

None.
