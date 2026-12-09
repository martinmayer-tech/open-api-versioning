---
title: "Feature Brief - Python FastAPI versions prototype"
summary: "A FastAPI prototype that serves two major API versions side by side, found by convention and backed by one injected service."
status: "approved"
version: "0.1.0"
---
# Feature Brief - Python FastAPI versions prototype

**Feature ID:** 0000001-python-fastapi-versions

## Business Goal

Show a developer how one FastAPI codebase serves two major API versions at the same time. Each version lives in its own package, and the app finds it by naming convention. Both versions share one domain service through dependency injection, so no version imports another.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Version 1 users endpoint | As an API client, I fetch a user by id from `/api/v1/users/{id}`, so that I get the v1 shape with one `name` field | must-have | 1 |
| Version 2 users endpoint | As an API client, I fetch a user by id from `/api/v2/users/{id}`, so that I get the v2 shape with `givenName` and `familyName` | must-have | 1 |
| Convention-based version discovery | As a developer, I add a package named `vN` under `app/api/`, so that the app serves `/api/vN/` with no edit to any other file | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All three | Unit and API system tests pass in CI |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| python-fastapi-versions | microservice | new | Serve the users contract in v1 and v2 from one FastAPI app |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| In-memory user seed (2 users) | python-fastapi-versions | none |

### Integration Points

None.

## Stack

| Concern | Decision |
|---------|----------|
| Language | Python 3.12 or later |
| Runtime | CPython with uvicorn |
| Framework | FastAPI |
| Frontend | none |
| Database | none (in-memory) |
| ORM | none |
| Testing | pytest, FastAPI `TestClient`, httpx against a live uvicorn process |
| IaC | none |
| Cloud | none |
| Compute | local process |
| CI | GitHub Actions |
| Build target | local |

## Scope Boundaries

### In Scope
- `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}`.
- Discovery of version packages by the `vN` naming rule.
- One shared `UserService` injected with `Depends`.
- An OpenAPI document per the FastAPI default at `/openapi.json`.
- A CI job that runs the component tests.

### Out of Scope
- Authentication and rate limiting. The prototype runs only on a local host.
- Write endpoints, persistence, and pagination.
- Header or media-type versioning.

### Deferred
- Version sunset headers (`Deprecation`, `Sunset`). Nothing depends on them.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Latency | p95 under 50 ms per request on the local host | 100 sequential requests in the system test |
| Test coverage | 90% line coverage or more for `app/` | `pytest --cov` |
| Security | No secrets, no dependency with a known high CVE | `pip-audit` in P3 |

## Constraints and Assumptions

### Constraints
- No version module imports another version module.
- Each version has its own files.

### Assumptions
- PyPI stays reachable from the build host and CI.

## Scenario Paths

**Happy path:**
> A client calls `/api/v1/users/1` and gets `{"id": 1, "name": "Ada Lovelace"}`. The same call on v2 returns `{"id": 1, "givenName": "Ada", "familyName": "Lovelace"}`.

**First-run path:**
> The app starts with two seeded users. No set-up step exists.

**Error / sad path:**
> An unknown id returns 404 with `{"error": {"code": "USER_NOT_FOUND", "message": ...}}` on both versions. An unknown version such as `/api/v9/` returns 404.

**Cross-session continuity:**
> Not applicable. The service holds no state that changes.

## Acceptance Criteria

- [ ] `GET /api/v1/users/1` returns 200 with `id` and `name` only.
- [ ] `GET /api/v2/users/1` returns 200 with `id`, `givenName`, and `familyName` only.
- [ ] An unknown id returns 404 with error code `USER_NOT_FOUND` on both versions.
- [ ] A new `vN` package under `app/api/` serves `/api/vN/` with no change to other files.
- [ ] Both versions call the same injected `UserService`, and a test override replaces it for both.
