---
title: "Feature Brief - TypeScript NestJS versions prototype"
summary: "A NestJS prototype that serves two major API versions side by side, with version modules found by folder convention and one injected service."
status: "approved"
version: "0.1.0"
---
# Feature Brief - TypeScript NestJS versions prototype

**Feature ID:** 0000002-typescript-nestjs-versions

## Business Goal

Show a developer how one NestJS codebase serves two major API versions at the same time. Each version lives in its own module folder, and the app loads it by folder convention. NestJS URI versioning routes each request, and the Nest container injects one shared service.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Version 1 users endpoint | As an API client, I fetch a user by id from `/api/v1/users/{id}`, so that I get the v1 shape with one `name` field | must-have | 1 |
| Version 2 users endpoint | As an API client, I fetch a user by id from `/api/v2/users/{id}`, so that I get the v2 shape with `givenName` and `familyName` | must-have | 1 |
| Convention-based version modules | As a developer, I add a folder named `vN` under `src/versions/`, so that the app serves `/api/vN/` with no edit to any other file | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All three | Unit and API system tests pass in CI |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| typescript-nestjs-versions | microservice | new | Serve the users contract in v1 and v2 from one NestJS app |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| In-memory user seed (2 users) | typescript-nestjs-versions | none |

### Integration Points

None.

## Stack

| Concern | Decision |
|---------|----------|
| Language | TypeScript |
| Runtime | Node 22 or later |
| Framework | NestJS with the Express platform |
| Frontend | none |
| Database | none (in-memory) |
| ORM | none |
| Testing | Jest with `@swc/jest`, `@nestjs/testing`, `supertest`, Node `fetch` against a listening app |
| IaC | none |
| Cloud | none |
| Compute | local process |
| CI | GitHub Actions |
| Build target | local |

## Scope Boundaries

### In Scope
- `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` with NestJS URI versioning.
- Version modules loaded from `src/versions/v*/` by folder convention.
- One `UserService` provided by a core module and injected into each version controller.
- A CI job that runs typecheck and tests.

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
| Test coverage | 90% line coverage or more for `src/` | `jest --coverage` |
| Security | No high or critical advisory | `npm audit --omit=dev --audit-level=high` in P3 |

## Constraints and Assumptions

### Constraints
- No version module imports another version module.
- Each version has its own folder.

### Assumptions
- The npm registry stays reachable from the build host and CI.

## Scenario Paths

**Happy path:**
> A client calls `/api/v1/users/1` and gets `{"id": 1, "name": "Ada Lovelace"}`. The same call on v2 returns `{"id": 1, "givenName": "Ada", "familyName": "Lovelace"}`.

**First-run path:**
> The app starts with two seeded users. No set-up step exists.

**Error / sad path:**
> An unknown id returns 404 with `{"error": {"code": "USER_NOT_FOUND", "message": ...}}` on both versions. A non-integer id returns 400. An unknown version returns 404.

**Cross-session continuity:**
> Not applicable. The service holds no state that changes.

## Acceptance Criteria

- [ ] `GET /api/v1/users/1` returns 200 with `id` and `name` only.
- [ ] `GET /api/v2/users/1` returns 200 with `id`, `givenName`, and `familyName` only.
- [ ] An unknown id returns 404 with error code `USER_NOT_FOUND` on both versions.
- [ ] A new `vN` folder under `src/versions/` serves `/api/vN/` with no change to other files.
- [ ] Both versions use the same injected `UserService`, and one test override replaces it for both.
