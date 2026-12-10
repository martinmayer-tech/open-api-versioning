---
title: "Feature Brief - FastAPI security findings"
summary: "The FastAPI prototype closes the 7 open findings of its security review under the ADR-0029 baseline."
status: "approved"
version: "0.15.0"
---
# Feature Brief - FastAPI security findings

**Feature ID:** 0000024-python-fastapi-security

## Business Goal

Leave the FastAPI prototype with no open security finding. Each finding ends fixed, or accepted in the row's ADR with a reason.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Reduced surface | As an API client, I get only the users routes with bounded ids, so that the app exposes no extra surface | must-have | 1 |
| Loopback launch | As a developer, I start the app bound to loopback, so that I can't expose it by mistake | must-have | 1 |
| Locked, audited build | As a maintainer, I install only hashed, audited packages in CI, so that a changed package fails the build | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All | Unit, API, and system tests pass in CI, and the scan job passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| python-fastapi-versions | microservice | existing | Serve the users routes with the ADR-0029 baseline |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| In-memory user seed (2 users) | python-fastapi-versions | none |

### Integration Points

None.

## Stack

| Concern | Decision |
|---------|----------|
| Language | Python 3.12 |
| Runtime | CPython 3.12 |
| Framework | FastAPI 0.166.0 on uvicorn 0.56.0 |
| Frontend | none |
| Database | none (in-memory) |
| ORM | none |
| Testing | pytest 9.2.0 with pytest-cov 7.1.0 |
| IaC | none |
| Cloud | none |
| Compute | local process |
| CI | GitHub Actions |
| Build target | local |

## Scope Boundaries

### In Scope
- The docs routes off, id bounds, and `nosniff` on every response.
- A `python -m app` launcher that refuses a non-loopback `HOST`.
- Hashed runtime and dev locks, a hardened workflow, and an OSV-Scanner job.

### Out of Scope
- Auth and rate limits (ADR-0004).
- A Host header check. No FastAPI finding names it.
- Any change to the users contract.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Latency | p95 under 50 ms per request on the local host | The existing live server test |
| Test coverage | 90% line coverage | pytest-cov |

## Constraints and Assumptions

### Constraints
- The users contract stays unchanged.
- The run follows ADR-0029.

### Assumptions
- PyPI stays reachable from the build host and CI.

## Scenario Paths

**Happy path:**
> A client calls `/api/v1/users/1` and gets the user with `X-Content-Type-Options: nosniff`.

**First-run path:**
> A developer runs `python -m app`, and the app listens on `127.0.0.1:8000`.

**Error / sad path:**
> `/docs` answers 404. An id of 0 gets a 422. `HOST=0.0.0.0 python -m app` exits with an error and never listens.

**Cross-session continuity:**
> Not applicable. The app holds no state between runs.

## Acceptance Criteria

- [ ] `/docs`, `/redoc`, and `/openapi.json` answer 404.
- [ ] An id below 1 or above 2147483647 gets a 422.
- [ ] Every response carries `X-Content-Type-Options: nosniff`.
- [ ] `python -m app` refuses a non-loopback `HOST`.
- [ ] CI installs hashed locks only and runs a dependency scan.
