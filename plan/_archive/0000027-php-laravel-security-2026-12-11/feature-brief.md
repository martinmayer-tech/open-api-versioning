---
title: "Feature Brief - Laravel security findings"
summary: "The Laravel prototype closes the 7 open findings of its security review under the ADR-0029 baseline."
status: "approved"
version: "0.18.0"
---
# Feature Brief - Laravel security findings

**Feature ID:** 0000027-php-laravel-security

## Business Goal

Leave the Laravel prototype with no open security finding. Each finding ends fixed, or accepted in the row's ADR with a reason.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Reduced surface | As an API client, I get `nosniff` on every response and a short error echo, so that the app exposes no extra surface | must-have | 1 |
| Loopback bind | As a developer, I start the server bound to loopback only, so that I can't expose it by mistake | must-have | 1 |
| Pinned CI | As a maintainer, I build on a pinned runner, PHP, and Composer release, so that CI stays reproducible | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All | PHPUnit passes in CI, and `composer audit` passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| php-laravel-versions | microservice | existing | Serve the users routes with the ADR-0029 baseline |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| In-memory user seed (2 users) | php-laravel-versions | none |

### Integration Points

None.

## Stack

| Concern | Decision |
|---------|----------|
| Language | PHP 8.3 |
| Runtime | PHP CLI server through `artisan serve` |
| Framework | Laravel 13 |
| Frontend | none |
| Database | none (in-memory) |
| ORM | none |
| Testing | PHPUnit |
| IaC | none |
| Cloud | none |
| Compute | local process |
| CI | GitHub Actions |
| Build target | local |

## Scope Boundaries

### In Scope
- `nosniff` on every response, no `X-Powered-By`, and a 64-byte cap on the echoed id.
- An id pattern that rejects a trailing newline.
- A `serve` command that refuses a host that is not loopback.
- A pinned runner, PHP minor, and Composer release, and a concurrency group that spares `main`.

### Out of Scope
- Auth and rate limits (ADR-0004).
- A check on a bare `php -S` start, which bypasses Laravel.
- Any change to the users contract.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Latency | p95 under 50 ms per request on the local host | The existing system test |
| Test coverage | 90% of lines | The CI coverage gate |

## Constraints and Assumptions

### Constraints
- The users contract stays unchanged.
- The run follows ADR-0029.

### Assumptions
- Packagist and the setup-php sources stay reachable from CI.

## Scenario Paths

**Happy path:**
> A client calls `/api/v1/users/1` and gets the user with `nosniff`.

**First-run path:**
> A developer runs `php artisan serve`, and it listens on `127.0.0.1:8000`.

**Error / sad path:**
> `php artisan serve --host=0.0.0.0` exits with status 2. A 200-byte id gets a 400 that quotes 64 bytes.

**Cross-session continuity:**
> Not applicable. The app holds no state between runs.

## Acceptance Criteria

- [ ] Every response carries `nosniff`, the 404 included.
- [ ] The `INVALID_ID` message quotes at most 64 bytes of the id, and `1%0A` gets a 400.
- [ ] `artisan serve` refuses a host that is not loopback with exit status 2.
- [ ] CI runs on a pinned image, PHP minor, and Composer release.
