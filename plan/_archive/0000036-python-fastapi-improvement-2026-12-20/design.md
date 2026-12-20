# Design - 0000036-python-fastapi-improvement

## Feature
- Problem: the FastAPI prototype drops a broken version package without a word, lacks a Host allowlist, and has nine smaller findings.
- Adoption mode: standard-iterative (signal: 24 archived runs beside eight components)
- Feature ID: 0000036-python-fastapi-improvement
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As a maintainer, I see a foreign `Host` refused and a 500 with its headers, so that no rebinding page reads the API.
  - US-002: As a maintainer, I see start-up fail on a misnamed or broken version package, so that no version vanishes without a word.
  - US-003: As a maintainer, I rely on a test that imports one version and proves the other stays unloaded, so that the separation claim holds.
  - US-004: As a maintainer, I see ruff and mypy in CI, one version string, and shared test helpers, so that the code stays clean.
- Acceptance criteria confirmed: 10
- Constraints: the users contract stays as it is. ADR-0004, ADR-0029, ADR-0030, and ADR-0038 apply.
- Integrations: none

## Architecture Layer
- Latency target: p95 under 50 ms in the live server test, as today
- Availability target: not applicable (local prototype)
- Scalability target: not applicable
- Security: no auth (ADR-0004). Host allowlist of `localhost`, `127.0.0.1`, and `[::1]`. No CORS header. Data classification: public seed data.
- Data privacy: no regulated data
- Observability: standard defaults
- Cost boundary: not constrained
- Measurable target: line coverage of `app/` at 98% or more, with ruff and mypy clean in CI.

## Engineering Layer
- Stack: Python 3.12, FastAPI, uvicorn, pytest with pytest-cov, ruff, mypy, pip-tools locks with hashes.
- Components: python-fastapi-versions, which serves the users API in v1 and v2.
- Data ownership: python-fastapi-versions owns its in-memory seed users.
- Deployment: local uvicorn on loopback.
- API versioning: URI versioning, unchanged.
- Dependency order: the app and CI units run in parallel, then the shared test fixtures, then docs.

## Component Paths
- src/python-fastapi-versions/
- .github/workflows/python-fastapi-versions.yml
- docs/
- plan/
- product.yml

## Scope
- In: the 11 findings of entry 0000044.
- Out: other components, contract changes, and `evidence.json`, which row 31 refreshes.
- Deferred: nothing deferred.

## Assumptions
- PyPI serves ruff and mypy wheels with hashes for Python 3.12 - impact if wrong: the static check runs unpinned, which ADR-0030 forbids.

## Risks
- A strict start-up check rejects a helper package under `app.api` (likelihood low, impact low): the package holds only version packages today.
- ruff or mypy flags existing code (likelihood medium, impact low): a later unit fixes each finding.

## Dependencies
- Upstream: row 27 merged.
- Downstream: row 31 refreshes the FastAPI guard evidence.
- Approved dependencies: ruff and mypy as dev dependencies, pinned with hashes.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - host-allowlist-and-safe-errors | ravintio-implement | ASGI middleware with tests |
| REQ-002 - loud-discovery | ravintio-implement | Start-up checks with tests |
| REQ-003 - isolation-test | ravintio-implement | One subprocess test |
| REQ-004 - static-checks-and-hygiene | ravintio-implement | CI, locks, and fixtures |

## Repo Instructions
None

## Version
- 0.25.0 (minor bump from 0.24.0)

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 20 Dec 2026 @ 07:41 PM UTC
