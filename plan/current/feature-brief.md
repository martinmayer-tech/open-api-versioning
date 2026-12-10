---
title: "Feature Brief - Spring Boot sunset headers"
summary: "The Spring Boot prototype marks v1 as retiring with Deprecation and Sunset headers, declared in the v1 files."
status: "approved"
version: "0.13.0"
---
# Feature Brief - Spring Boot sunset headers

**Feature ID:** 0000015-java-spring-sunset

## Business Goal

Show a developer how a Spring Boot version declares its own retirement. The app then tells every v1 client when v1 became deprecated and when it retires.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| v1 retirement headers | As an API client, I call any v1 route, so that I get `Deprecation` and `Sunset` headers with the retirement dates | must-have | 1 |
| Retirement by convention | As a developer, I declare a `VersionRetirement` bean in a version's own files, so that its responses carry the headers with no other edit | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Both | Unit and API system tests pass in CI |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| java-spring-versions | microservice | existing | Add retirement headers to the versions that declare them |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| In-memory user seed (2 users) | java-spring-versions | none |

### Integration Points

None.

## Stack

| Concern | Decision |
|---------|----------|
| Language | Java 25 |
| Runtime | Java 25 |
| Framework | Spring Boot 4.2 with Spring Framework 7.1 |
| Frontend | none |
| Database | none (in-memory) |
| ORM | none |
| Testing | JUnit 5 with MockMvc and `@SpringBootTest` |
| IaC | none |
| Cloud | none |
| Compute | local process |
| CI | GitHub Actions |
| Build target | local |

## Scope Boundaries

### In Scope
- A `Retirement` type that formats the `Deprecation` and `Sunset` values.
- A a `VersionRetirement` bean declaration in `src/main/java/apiversions/versions/v1/V1Retirement.java`.
- One step that adds the headers to each response of a retiring version.

### Out of Scope
- A `Link` header and a retirement notice page.
- Removing v1, or any change to the v2 responses.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Latency | p95 under 50 ms per request on the local host | The existing live server test |
| Test coverage | 90% line coverage or more, enforced by the JaCoCo check in `mvnw verify` | `./mvnw verify` with JaCoCo 0.8.16 |

## Constraints and Assumptions

### Constraints
- No application file outside `src/main/java/apiversions/versions/v1/` names version 1.
- Header values follow ADR-0021.

### Assumptions
- Maven Central stays reachable from the build host and CI.

## Scenario Paths

**Happy path:**
> A client calls `/api/v1/users/1` and gets the user with `Deprecation: @1796083200` and `Sunset: Wed, 30 Jun 2027 23:59:59 GMT`.

**First-run path:**
> The server starts with v1 marked as retiring. No set-up step exists.

**Error / sad path:**
> A v1 404 or 400 response also carries both headers. A v2 response and an unknown version carry neither.

**Cross-session continuity:**
> Not applicable. The dates are constants.

## Acceptance Criteria

- [ ] A v1 200 response carries both headers with the ADR-0021 values.
- [ ] A v1 404 and a v1 400 response carry both headers.
- [ ] A v2 response and an unknown version carry neither header.
- [ ] A version that declares a `VersionRetirement` bean gets the headers with no other file changed.
