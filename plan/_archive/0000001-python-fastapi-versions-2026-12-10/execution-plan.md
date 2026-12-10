# Execution Plan - Python FastAPI versions prototype

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000001-python-fastapi-versions
**Version:** 0.1.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-v1-users-endpoint.md](requirements/req-001-v1-users-endpoint.md) | v1 users endpoint returns `id` and `name` |
| [req-002-v2-users-endpoint.md](requirements/req-002-v2-users-endpoint.md) | v2 users endpoint returns `id`, `givenName`, and `familyName` |
| [req-003-version-discovery.md](requirements/req-003-version-discovery.md) | Version packages mount by convention and share one injected service |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Read latency on the local host | p95 under 50 ms | 100 sequential requests in the system test |
| NFR-002 | Quality | Line coverage of `app/` | 90% or more | `pytest --cov=app` |
| NFR-003 | Security | Known high CVEs in dependencies | 0 | `pip-audit` in P3 |

## API Summary

The full contract is in `openapi-spec.yaml`.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /api/v1/users/{id} | Read a user in the v1 shape | REQ-001 |
| GET | /api/v2/users/{id} | Read a user in the v2 shape | REQ-002 |

## Data Model Summary

The full schema is in `src/python-fastapi-versions/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| User | python-fastapi-versions | id, given_name, family_name | none |

## Component Interactions

```mermaid
flowchart LR
    C[Client] -->|GET /api/v1| V1[app.api.v1 router]
    C -->|GET /api/v2| V2[app.api.v2 router]
    V1 -->|Depends| S[UserService]
    V2 -->|Depends| S
    S --> R[InMemoryUserRepository]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test file | `pyproject.toml` `[tool.pytest.ini_options]` sets `testpaths = ["tests"]` | U1 |
| Workflow job edit | none found | U4 |
| Public interface change | none found | U2 |

## Branch-point reads

`origin` holds no `main` branch, so the base is the local branch.

| File | Commit read | Unit |
|------|-------------|------|
| `src/python-fastapi-versions/pyproject.toml` | new | U1 |
| `src/python-fastapi-versions/app/main.py` | new | U1 |
| `src/python-fastapi-versions/app/core/users.py` | new | U1 |
| `src/python-fastapi-versions/app/deps.py` | new | U1 |
| `src/python-fastapi-versions/app/api/v1/` | new | U2 |
| `src/python-fastapi-versions/app/api/v2/` | new | U3 |
| `.github/workflows/python-fastapi-versions.yml` | new | U4 |
| `product.yml` | new | U1 |
| `src/python-fastapi-versions/README.md` | new | U5 |

## Concurrency plan

Units: U1 domain, provider, and app factory. U2 v1 package. U3 v2 package. U4 CI job. U5 living docs. U6 discovery and system tests.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `pyproject.toml`, `app/main.py`, `app/core/`, `app/deps.py`, `tests/unit/`, `product.yml` | 1 | Every later unit imports the factory and the service | none |
| U2 | U1 | `app/api/v1/`, `tests/api/test_v1.py` | 2 | none | none |
| U3 | U1 | `app/api/v2/`, `tests/api/test_v2.py` | 2 | none | none |
| U4 | U1 | `.github/workflows/python-fastapi-versions.yml` | 2 | none | none |
| U6 | U2, U3 | `tests/api/test_discovery.py`, `tests/system/` | 3 | none | port:ephemeral |
| U5 | U2, U3 | `src/python-fastapi-versions/README.md`, `docs/` | 3 | none | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | PyPI stays reachable from the build host and CI | No install, no tests |

## Open Questions

None.
