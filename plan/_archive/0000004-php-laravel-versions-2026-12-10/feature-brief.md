---
title: "Feature Brief - PHP Laravel versions prototype"
summary: "A Laravel prototype that serves two major API versions side by side, with version route files loaded by folder convention and one container-bound service."
status: "approved"
version: "0.4.0"
---
# Feature Brief - PHP Laravel versions prototype

**Feature ID:** 0000004-php-laravel-versions

## Business Goal

Show a developer how one Laravel codebase serves two major API versions at the same time. Each version lives in its own folder with its own routes and controller. A service provider loads each folder by convention, and the Laravel container injects one shared service.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Version 1 users endpoint | As an API client, I fetch a user by id from `/api/v1/users/{id}`, so that I get the v1 shape with one `name` field | must-have | 1 |
| Version 2 users endpoint | As an API client, I fetch a user by id from `/api/v2/users/{id}`, so that I get the v2 shape with `givenName` and `familyName` | must-have | 1 |
| Convention-based version folders | As a developer, I add a folder named `VN` under `app/Versions/`, so that the app serves `/api/vN/` with no edit to any other file | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All three | Unit and API system tests pass in CI |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| php-laravel-versions | microservice | new | Serve the users contract in v1 and v2 from one Laravel app |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| In-memory user seed (2 users) | php-laravel-versions | none |

### Integration Points

None.

## Stack

| Concern | Decision |
|---------|----------|
| Language | PHP |
| Runtime | PHP 8.3 or later |
| Framework | Laravel 13 |
| Frontend | none |
| Database | none (in-memory) |
| ORM | none |
| Testing | PHPUnit 12 with Laravel HTTP tests, and a system test against the PHP built-in server |
| IaC | none |
| Cloud | none |
| Compute | local process |
| CI | GitHub Actions |
| Build target | local |

## Scope Boundaries

### In Scope
- `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` mounted under `/api/vN/`.
- Version route files loaded from `app/Versions/V*/routes.php` by folder convention.
- One `UserService` interface bound in the Laravel container and injected into each version controller.
- A CI job that runs `composer validate`, `composer audit`, and the tests with a coverage gate.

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
| Test coverage | 90% line coverage or more for `app/` | `phpunit --coverage-text` with PCOV in CI |
| Security | No known advisory | `composer audit` in P3 and CI |

## Constraints and Assumptions

### Constraints
- No version folder references another version folder.
- Each version has its own folder.

### Assumptions
- Packagist stays reachable from the build host and CI.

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
- [ ] A new `VN` folder under `app/Versions/` serves `/api/vN/` with no change to other files.
- [ ] Both versions use the same container-bound `UserService`, and one `$this->app->instance()` call replaces it for both.
