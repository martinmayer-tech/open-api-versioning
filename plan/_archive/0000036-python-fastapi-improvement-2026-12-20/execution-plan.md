# Execution Plan - FastAPI code improvement

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000036-python-fastapi-improvement
**Version:** 0.25.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-host-allowlist-and-safe-errors.md](requirements/req-001-host-allowlist-and-safe-errors.md) | The app answers 400 to a foreign Host, and every response, a 500 included, carries nosniff. |
| [req-002-loud-discovery.md](requirements/req-002-loud-discovery.md) | Start-up fails and names any package under app.api that is not a valid version package. |
| [req-003-isolation-test.md](requirements/req-003-isolation-test.md) | A subprocess test imports each version and proves no other version loads. |
| [req-004-static-checks-and-hygiene.md](requirements/req-004-static-checks-and-hygiene.md) | ruff and mypy run in CI, the version string has one source, shared fixtures replace copies, and the workflow triggers on main only. |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Quality | Line coverage of `app/` | 98% or more | `pytest --cov` in CI, gate at 90% |
| NFR-002 | Quality | Static checks | 0 ruff and mypy errors | CI steps |
| NFR-003 | Performance | Live server p95 latency | Under 50 ms | `test_live_server.py` |

## API Summary

No endpoint changes. A foreign host gets 400 on every path.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| any | any | 400 for a foreign `Host` | REQ-001 |

## Data Model Summary

No change to the data model.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| Seed user | python-fastapi-versions | id, name | none |

## Component Interactions

```mermaid
flowchart LR
    C[Client] --> S[Security headers ASGI layer]
    S --> H[Host check]
    H --> E[FastAPI error handling]
    E --> R[Version routers]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| App factory and discovery | `tests/api/test_discovery.py`, `tests/api/test_hardening.py`, `tests/unit/test_app_factory.py` | U1 |
| Workflow and locks | `tests/unit/test_supply_chain.py` | U2 |
| Shared fixtures | `tests/api/test_retirement.py`, `tests/system/*` | U2, U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/python-fastapi-versions/app/main.py` | 70501e9 | U1 |
| `src/python-fastapi-versions/app/security.py` | new | U1 |
| `src/python-fastapi-versions/tests/api/test_discovery.py` | 4b61509 | U1 |
| `src/python-fastapi-versions/tests/api/test_hardening.py` | 70501e9 | U1 |
| `src/python-fastapi-versions/tests/api/test_isolation.py` | new | U1 |
| `src/python-fastapi-versions/pyproject.toml` | 70501e9 | U2 |
| `src/python-fastapi-versions/requirements-dev.lock` | 70501e9 | U2 |
| `.github/workflows/python-fastapi-versions.yml` | 70501e9 | U2 |
| `src/python-fastapi-versions/tests/unit/test_supply_chain.py` | 70501e9 | U2 |
| `src/python-fastapi-versions/tests/system/conftest.py` | new | U2 |
| `src/python-fastapi-versions/tests/api/conftest.py` | new | U3 |
| `src/python-fastapi-versions/tests/api/test_retirement.py` | 23a40a4 | U3 |
| `src/python-fastapi-versions/README.md` | 70501e9 | U4 |
| `src/python-fastapi-versions/docs/test-coverage.md` | 70501e9 | U4 |
| `src/python-fastapi-versions/component.yml` | 70501e9 | U4 |

## Concurrency plan

Units: U1 (REQ-001 to REQ-003, app and API tests), U2 (REQ-004, CI and locks), U3 (REQ-004, fixtures and fixes), U4 (living docs)

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `app/`, API tests | 1 | - | none |
| U2 | none | `pyproject.toml`, locks, workflow, unit and system tests | 1 | - | `.venv` in a scratch folder |
| U3 | U1, U2 | API fixtures, any ruff or mypy fix | 2 | Edits files of both U1 and U2 | none |
| U4 | U3 | README, component docs, `component.yml`, `docs/` indexes | 3 | Documents the final state | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | PyPI serves ruff and mypy wheels with hashes for Python 3.12. | The static check runs unpinned, which ADR-0030 forbids. |

## Open Questions

None.
