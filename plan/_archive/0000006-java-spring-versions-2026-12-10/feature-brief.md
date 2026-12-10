---
title: "Feature Brief - Java Spring Boot versions prototype"
summary: "A Spring Boot prototype that serves two major API versions side by side, with version controllers routed by package convention and one Spring-managed service."
status: "approved"
version: "0.6.0"
---
# Feature Brief - Java Spring Boot versions prototype

**Feature ID:** 0000006-java-spring-versions

## Business Goal

Show a developer how one Spring Boot codebase serves two major API versions at the same time. Each version lives in its own package with its own controller. Spring API versioning reads the version from the package by convention, and Spring injects one shared service.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Version 1 users endpoint | As an API client, I fetch a user by id from `/api/v1/users/{id}`, so that I get the v1 shape with one `name` field | must-have | 1 |
| Version 2 users endpoint | As an API client, I fetch a user by id from `/api/v2/users/{id}`, so that I get the v2 shape with `givenName` and `familyName` | must-have | 1 |
| Convention-based version packages | As a developer, I add a controller in package `apiversions.versions.vN`, so that the app serves `/api/vN/` with no edit to any other file | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All three | Unit and API system tests pass in CI |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| java-spring-versions | microservice | new | Serve the users contract in v1 and v2 from one Spring Boot app |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| In-memory user seed (2 users) | java-spring-versions | none |

### Integration Points

None.

## Stack

| Concern | Decision |
|---------|----------|
| Language | Java |
| Runtime | Java 25 (LTS) |
| Framework | Spring Boot 4.2 with Spring Framework 7 API versioning |
| Frontend | none |
| Database | none (in-memory) |
| ORM | none |
| Testing | JUnit 6 with MockMvc, and a system test against a live Tomcat server on a random port |
| IaC | none |
| Cloud | none |
| Compute | local process |
| CI | GitHub Actions |
| Build target | local |

## Scope Boundaries

### In Scope
- `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` mounted under `/api/vN/`.
- Version controllers routed by the package segment `vN` under `apiversions.versions`.
- One `UserService` bean injected into each version controller.
- A CI job that runs the Maven build, the tests with a JaCoCo coverage gate, and a vulnerability scan.

### Out of Scope
- Authentication and rate limiting (ADR-0004).
- Write endpoints, persistence, and pagination.
- Header or media-type versioning.
- An OpenAPI UI or Actuator. The contract lives in the component docs.

### Deferred
- `Deprecation` and `Sunset` headers (backlog 0000008). They block nothing.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Latency | p95 under 50 ms per request on the local host | 100 sequential requests in the system test |
| Test coverage | 90% line coverage or more for `src/main/java` | JaCoCo `check` goal in `mvn verify` |
| Security | No known vulnerable dependency | A vulnerability scan in CI |

## Constraints and Assumptions

### Constraints
- No version package references another version package.
- Each version has its own package.

### Assumptions
- Maven Central stays reachable from the build host and CI.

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
- [ ] A new controller in package `apiversions.versions.vN` serves `/api/vN/` with no change to other files.
- [ ] Both versions use the same `UserService` bean, and one test bean replaces it for both.
