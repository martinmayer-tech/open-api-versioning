# Design - 0000001-python-fastapi-versions

## Feature
- Problem: A developer needs a working FastAPI example that serves two major API versions side by side, with no coupling between versions.
- Adoption mode: greenfield (signal: no plan/_archive/, src/ holds only README.md)
- Feature ID: 0000001-python-fastapi-versions
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As an API client, I fetch a user by id from `/api/v1/users/{id}`, so that I get the v1 shape with one `name` field
  - US-002: As an API client, I fetch a user by id from `/api/v2/users/{id}`, so that I get the v2 shape with `givenName` and `familyName`
  - US-003: As a developer, I add a package named `vN` under `app/api/`, so that the app serves `/api/vN/` with no edit to any other file
- Acceptance criteria confirmed: 5
- Constraints: no version module imports another. Each version has its own files.
- Integrations: none

## Architecture Layer
- Latency target: p95 under 50 ms per request on the local host
- Availability target: not applicable, local prototype
- Scalability target: not applicable, local prototype
- Security: no auth, public local prototype. Synthetic data, public classification.
- Data privacy: no regulated data
- Observability: standard defaults (uvicorn access log)
- Cost boundary: not constrained

## Engineering Layer
- Stack: none / Python 3.12+ FastAPI on uvicorn / none / none / none / none / local process / GitHub Actions / Build target: local
- Components: `python-fastapi-versions`: serves the users contract in v1 and v2 from one app
- Data ownership: `python-fastapi-versions` owns the in-memory user seed
- Deployment: one local uvicorn process
- API versioning: URL path prefix `/api/vN/`. The app factory scans `app.api` for packages that match `v[0-9]+` and mounts each package's `router`. A shared `UserService` reaches each version through a FastAPI `Depends` provider.

## Component Paths
- src/python-fastapi-versions/
- docs/
- plan/
- .github/workflows/
- product.yml

## Scope
- In: v1 and v2 users endpoints, convention-based discovery, one injected service, CI job
- Out: auth, rate limiting, writes, persistence, pagination, header or media-type versioning
- Deferred: `Deprecation` and `Sunset` headers. They block nothing.

## Assumptions
- PyPI stays reachable from the build host and CI - impact if wrong: no install, no tests

## Risks
- origin holds no main branch, so P4 cannot merge a PR into main. Likelihood high, impact high.
- A FastAPI release changes router mounting. Likelihood low, impact low. The version pins in `pyproject.toml` contain it.

## Dependencies
- Upstream: none
- Downstream: features 0000002 to 0000007 reuse the contract and the CI pattern
- Approved dependencies: fastapi, uvicorn, pydantic (FastAPI dependency), pytest, pytest-cov, httpx2 (ADR-0005, replaces httpx), pip-audit (P3 only)

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - v1-users-endpoint | ravintio-implement | TDD loop for one endpoint and its schema |
| REQ-002 - v2-users-endpoint | ravintio-implement | TDD loop for one endpoint and its schema |
| REQ-003 - version-discovery | ravintio-implement | TDD loop for the app factory and the shared service |

## Repo Instructions: None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 09 DEC 2026 @ 10:56 PM UTC
