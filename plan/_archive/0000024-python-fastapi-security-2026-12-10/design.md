# Design - 0000024-python-fastapi-security

## Feature
- Problem: The FastAPI prototype leaves 7 security findings open, from unhashed locks to public docs routes.
- Adoption mode: standard-iterative (signal: `src/python-fastapi-versions` exists)
- Feature ID: 0000024-python-fastapi-security
- Version: 0.15.0 (minor bump from 0.14.0)
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As an API client, I get only the users routes with bounded ids, so that the app exposes no extra surface
  - US-002: As a developer, I start the app bound to loopback, so that I can't expose it by mistake
  - US-003: As a maintainer, I install only hashed, audited packages in CI, so that a changed package fails the build
- Acceptance criteria confirmed: 9
- Constraints: the users contract stays unchanged. The 422 for a non-integer id stays.
- Integrations: none

## Architecture Layer
- Latency target: p95 under 50 ms per request on the local host, unchanged
- Availability target: not applicable, local prototype
- Scalability target: not applicable, local prototype
- Security: no auth (ADR-0004). The run applies the ADR-0029 baseline.
- Data privacy: no regulated data
- Observability: unchanged
- Cost boundary: not constrained

## Engineering Layer
- Stack: Python 3.12, FastAPI 0.166.0, uvicorn 0.56.0, pytest 9.2.0
- Components: `python-fastapi-versions`: drops the docs routes, bounds the id, adds `nosniff`, and adds a loopback-only launcher
- Data ownership: unchanged. `python-fastapi-versions` owns its in-memory seed.
- Deployment: unchanged
- `create_app()` passes `docs_url=None`, `redoc_url=None`, and `openapi_url=None`. Tests read the schema with `app.openapi()` in process.
- Both routers declare `id` with `Path(ge=1, le=2147483647)`. An id outside the range gets the existing 422.
- One middleware sets `X-Content-Type-Options: nosniff` on every response.
- `python -m app` starts uvicorn without `--reload`. It reads `HOST` and `PORT`, and exits with an error when `HOST` is not a loopback address.
- `requirements.lock` holds the runtime packages and `requirements-dev.lock` adds the test packages. Both carry hashes from `pip-compile --generate-hashes`.
- CI installs `requirements-dev.lock` with `--require-hashes` and drops the editable install. It runs on `ubuntu-24.04` and asserts Python 3.12.
- A `scan` job runs OSV-Scanner on both locks (ADR-0020). A concurrency group cancels superseded runs off `main` only.

## Component Paths
- src/python-fastapi-versions/
- .github/workflows/python-fastapi-versions.yml
- docs/
- plan/
- product.yml

## Scope
- In: the 7 findings of backlog 0000017, tests, and docs
- Out: auth, rate limits, a Host header check, and any change to the users contract
- Deferred: none

## Assumptions
- PyPI stays reachable from the build host and CI - impact if wrong: no install, no tests
- `ubuntu-24.04` keeps Python 3.12 as its system `python3` - impact if wrong: the version check fails the build

## Risks
- The live test polls `/openapi.json` for readiness, which now answers 404. Likelihood high, impact medium. Mitigation: poll a v1 route.
- A hashed install fails on a platform with no matching wheel. Likelihood low, impact medium. Mitigation: `pip-compile` records the hashes of every published file.

## Dependencies
- Upstream: none
- Downstream: rows 16 to 21 follow the same baseline
- Approved dependencies: no new runtime dependency. pip-tools runs only to write the locks.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - reduced-surface | ravintio-implement | TDD loop for the docs routes, id bounds, and `nosniff` |
| REQ-002 - loopback-launch | ravintio-implement | TDD loop for the launcher guard |
| REQ-003 - locked-audited-build | ravintio-implement | Locks and CI, checked by a test that reads the files |

## Repo Instructions: None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 10 Dec 2026 @ 08:41 PM UTC
