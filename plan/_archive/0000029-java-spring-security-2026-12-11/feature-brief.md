---
title: "Feature Brief - Spring security findings"
summary: "The Spring prototype closes the 9 open findings of its security review under the ADR-0029 baseline."
status: "approved"
version: "0.20.0"
---
# Feature Brief - Spring security findings

**Feature ID:** 0000029-java-spring-security

## Business Goal

Leave the Spring prototype with no open security finding. Each finding ends fixed, or accepted in the row's ADR with a reason.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Reduced surface | As an API client, I get `nosniff` and a short error echo, so that the app exposes no extra surface | must-have | 1 |
| Local only | As a developer, I reach the app only on loopback with a local `Host`, so that I can't expose it by mistake | must-have | 1 |
| Patched and pinned CI | As a maintainer, I build on a patched Tomcat, a pinned runner, and a weekly scan, so that CI catches new advisories | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All | `mvnw verify` and the OSV scan pass in CI |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| java-spring-versions | microservice | existing | Serve the users routes with the ADR-0029 baseline |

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
| Runtime | JVM |
| Framework | Spring Boot 4.2 on Tomcat 11 |
| Frontend | none |
| Database | none (in-memory) |
| ORM | none |
| Testing | JUnit 5 and Spring Boot Test |
| IaC | none |
| Cloud | none |
| Compute | local process |
| CI | GitHub Actions |
| Build target | local |

## Scope Boundaries

### In Scope
- `nosniff` on every response and a 64-byte cap on the echoed id.
- A host filter for local names and a start check on `server.address`.
- Tomcat 11.0.30, a pinned runner, a weekly scan, and a concurrency group that spares `main`.
- The full version alias rule in the docs, and a convention test that counts every versioned handler.

### Out of Scope
- Auth and rate limits (ADR-0004).
- A strict version parser. ADR-0015 keeps the aliases.
- Any change to the users contract.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Latency | p95 under 50 ms per request on the local host | The existing system test |
| Test coverage | 90% of lines | The JaCoCo gate |

## Constraints and Assumptions

### Constraints
- The users contract stays unchanged.
- The run follows ADR-0029.

### Assumptions
- Maven Central and the OSV API stay reachable from CI.

## Scenario Paths

**Happy path:**
> A client calls `/api/v1/users/1` with `Host: localhost:8080` and gets the user with `nosniff`.

**First-run path:**
> A developer runs `./mvnw spring-boot:run`, and it listens on `127.0.0.1:8080`.

**Error / sad path:**
> `--server.address=0.0.0.0` exits with status 2. `Host: evil.example` gets a 400. A 200-byte id gets a 400 that quotes 64 bytes.

**Cross-session continuity:**
> Not applicable. The app holds no state between runs.

## Acceptance Criteria

- [ ] Every response carries `nosniff`, the host filter 400 included.
- [ ] The `INVALID_ID` message quotes at most 64 bytes of the id.
- [ ] A foreign or empty `Host` gets a 400.
- [ ] The app refuses a `server.address` that is not loopback with exit status 2.
- [ ] CI uses Tomcat 11.0.30, a pinned image, and a weekly scan.
