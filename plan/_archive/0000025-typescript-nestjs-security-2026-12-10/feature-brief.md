---
title: "Feature Brief - NestJS security findings"
summary: "The NestJS prototype closes the open findings of its security review under the ADR-0029 baseline."
status: "approved"
version: "0.16.0"
---
# Feature Brief - NestJS security findings

**Feature ID:** 0000025-typescript-nestjs-security

## Business Goal

Leave the NestJS prototype with no open security finding. Each finding ends fixed, or accepted in the row's ADR with a reason.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Reduced surface | As an API client, I get bounded ids and no framework banner, so that the app exposes no extra surface | must-have | 1 |
| Scriptless, pinned build | As a maintainer, I install with no package scripts on a pinned runner, so that CI stays reproducible | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Both | Unit, API, and system tests pass in CI |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| typescript-nestjs-versions | microservice | existing | Serve the users routes with the ADR-0029 baseline |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| In-memory user seed (2 users) | typescript-nestjs-versions | none |

### Integration Points

None.

## Stack

| Concern | Decision |
|---------|----------|
| Language | TypeScript 7.0.2 |
| Runtime | Node 22 or later, Node 24 in CI |
| Framework | NestJS 12.6.3 on Express |
| Frontend | none |
| Database | none (in-memory) |
| ORM | none |
| Testing | Jest 30.5.2 with supertest |
| IaC | none |
| Cloud | none |
| Compute | local process |
| CI | GitHub Actions |
| Build target | local |

## Scope Boundaries

### In Scope
- No `X-Powered-By`, `nosniff` on every response, and id bounds.
- `.npmrc` with `ignore-scripts=true`.
- A pinned runner, a Node version check, and a concurrency group.

### Out of Scope
- Auth and rate limits (ADR-0004).
- `helmet`. Two headers do not justify a new dependency.
- Any change to the users contract.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Latency | p95 under 50 ms per request on the local host | The existing live server test |
| Test coverage | 90% line coverage | Jest coverage |

## Constraints and Assumptions

### Constraints
- The users contract stays unchanged.
- The run follows ADR-0029.

### Assumptions
- The npm registry stays reachable from the build host and CI.

## Scenario Paths

**Happy path:**
> A client calls `/api/v1/users/1` and gets the user with `nosniff` and no `X-Powered-By`.

**First-run path:**
> A developer runs `npm ci`, and no package script runs.

**Error / sad path:**
> An id of 0 or 2147483648 gets a 400. An unknown route gets a 404 with `nosniff`.

**Cross-session continuity:**
> Not applicable. The app holds no state between runs.

## Acceptance Criteria

- [ ] No response carries `X-Powered-By`, and every response carries `nosniff`.
- [ ] An id below 1 or above 2147483647 gets a 400.
- [ ] `npm ci` runs no package script, and the tests pass.
- [ ] CI runs on a pinned image and checks the Node version.
