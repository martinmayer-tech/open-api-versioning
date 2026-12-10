---
title: "Feature Brief - Rust axum versions prototype"
summary: "An axum prototype that serves two major API versions side by side, with version modules found by file convention and one service shared as router state."
status: "approved"
version: "0.7.0"
---
# Feature Brief - Rust axum versions prototype

**Feature ID:** 0000007-rust-axum-versions

## Business Goal

Show a developer how one axum codebase serves two major API versions at the same time. Each version lives in its own file and implements a shared trait. A build script finds the version files by name, and one service reaches every version as router state.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Version 1 users endpoint | As an API client, I fetch a user by id from `/api/v1/users/{id}`, so that I get the v1 shape with one `name` field | must-have | 1 |
| Version 2 users endpoint | As an API client, I fetch a user by id from `/api/v2/users/{id}`, so that I get the v2 shape with `givenName` and `familyName` | must-have | 1 |
| Convention-based version files | As a developer, I add a file `src/versions/vN.rs` that implements the `ApiVersion` trait, so that the app serves `/api/vN/` with no edit to any other file | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All three | Unit and API system tests pass in CI |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| rust-axum-versions | microservice | new | Serve the users contract in v1 and v2 from one axum app |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| In-memory user seed (2 users) | rust-axum-versions | none |

### Integration Points

None.

## Stack

| Concern | Decision |
|---------|----------|
| Language | Rust |
| Runtime | Rust 1.100 stable with tokio |
| Framework | axum 0.8 |
| Frontend | none |
| Database | none (in-memory) |
| ORM | none |
| Testing | `cargo test` with in-process router calls through `tower`, and a system test against a live server on a free port |
| IaC | none |
| Cloud | none |
| Compute | local process |
| CI | GitHub Actions |
| Build target | local |

## Scope Boundaries

### In Scope
- `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` mounted under `/api/vN/`.
- Version modules found by a build script from the file names `src/versions/vN.rs`.
- One `UserService` value shared with each version router as state.
- A CI job that runs the format and lint checks, the tests with a coverage gate, and a vulnerability scan.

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
| Test coverage | 90% line coverage or more for `src/` | `cargo llvm-cov --fail-under-lines 90` |
| Security | No known vulnerable dependency | A vulnerability scan in CI |

## Constraints and Assumptions

### Constraints
- No version module references another version module.
- Each version has its own file.

### Assumptions
- crates.io stays reachable from the build host and CI.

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
- [ ] A new file `src/versions/vN.rs` serves `/api/vN/` with no change to other files.
- [ ] Both versions use the same `UserService` value, and one fake service replaces it for both.
