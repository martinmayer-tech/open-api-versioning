---
title: "Feature Brief - Go versions prototype"
summary: "A Go prototype that serves two major API versions side by side, with self-registering version packages and one injected service."
status: "approved"
version: "0.3.0"
---
# Feature Brief - Go versions prototype

**Feature ID:** 0000003-go-versions

## Business Goal

Show a developer how one Go codebase serves two major API versions at the same time. Each version lives in its own package and registers itself in `init()`. The app mounts each version under `/api/vN/` and passes one shared service interface to each.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Version 1 users endpoint | As an API client, I fetch a user by id from `/api/v1/users/{id}`, so that I get the v1 shape with one `name` field | must-have | 1 |
| Version 2 users endpoint | As an API client, I fetch a user by id from `/api/v2/users/{id}`, so that I get the v2 shape with `givenName` and `familyName` | must-have | 1 |
| Self-registering version packages | As a developer, I add a `vN` package and run `go generate`, so that the app serves `/api/vN/` with no hand edit elsewhere | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All three | Unit and API system tests pass in CI |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| go-versions | microservice | new | Serve the users contract in v1 and v2 from one Go binary |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| In-memory user seed (2 users) | go-versions | none |

### Integration Points

None.

## Stack

| Concern | Decision |
|---------|----------|
| Language | Go |
| Runtime | Go 1.24 or later |
| Framework | standard library `net/http` |
| Frontend | none |
| Database | none (in-memory) |
| ORM | none |
| Testing | `go test` with `net/http/httptest`, and a system test against a listening server |
| IaC | none |
| Cloud | none |
| Compute | local process |
| CI | GitHub Actions |
| Build target | local |

## Scope Boundaries

### In Scope
- `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` mounted under `/api/vN/`.
- Version packages that register themselves in `init()`, with a generated blank-import file.
- One `users.Service` interface passed to each version factory.
- A CI job that runs `go vet`, the stale-file check, tests, and `govulncheck`.

### Out of Scope
- Authentication and rate limiting (ADR-0004).
- Write endpoints, persistence, and pagination.
- Header or media-type versioning.
- An OpenAPI UI. The contract lives in the component docs.

### Deferred
- `Deprecation` and `Sunset` headers (backlog 0000008). They block nothing.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Latency | p95 under 50 ms per request on the local host | 100 sequential requests in the system test |
| Test coverage | 90% statement coverage or more for `internal/` and `tools/` | `go test -coverpkg` |
| Security | No known vulnerability | `govulncheck ./...` in P3 |

## Constraints and Assumptions

### Constraints
- No version package imports another version package.
- Each version has its own folder.

### Assumptions
- The Go module proxy stays reachable from CI for `govulncheck`.

## Scenario Paths

**Happy path:**
> A client calls `/api/v1/users/1` and gets `{"id": 1, "name": "Ada Lovelace"}`. The same call on v2 returns `{"id": 1, "givenName": "Ada", "familyName": "Lovelace"}`.

**First-run path:**
> The server starts with two seeded users. No set-up step exists.

**Error / sad path:**
> An unknown id returns 404 with `{"error": {"code": "USER_NOT_FOUND", "message": ...}}` on both versions. A non-integer id returns 400. An unknown version returns 404.

**Cross-session continuity:**
> Not applicable. The service holds no state that changes.

## Acceptance Criteria

- [ ] `GET /api/v1/users/1` returns 200 with `id` and `name` only.
- [ ] `GET /api/v2/users/1` returns 200 with `id`, `givenName`, and `familyName` only.
- [ ] An unknown id returns 404 with error code `USER_NOT_FOUND` on both versions.
- [ ] A new `vN` package under `internal/versions/` serves `/api/vN/` after `go generate`, with no hand edit to other files.
- [ ] Both versions use the same injected `users.Service`, and one fake passed to `app.New` replaces it for both.
