---
title: "Feature Brief - Java Spring Boot code improvement"
summary: "Resolve each finding of backlog entry 0000049 for the Spring Boot prototype under ADR-0038."
status: "approved"
version: "0.29.0"
---
# Feature Brief - Java Spring Boot code improvement

**Feature ID:** 0000041-java-spring-improvement

## Business Goal

The review found that an overflowing version number gets a 500, and that an encoded version carries v1 headers onto a 404. Discovery added two gaps: `OPTIONS *` skips the host rule, and a dot segment carries v1 headers. This row closes all 9 findings of entry 0000049 under ADR-0038, test-first. It also adds an isolation test and a bad-name check, so Spring Boot proves all three guard kinds.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Safe version paths | As a maintainer, I see any version segment get the contract answer and the right headers, so that no path gets a 500 or misleading headers | must-have | 1 |
| Host rule | As a maintainer, I see a foreign `Host` get a JSON 400 on every request form, so that every prototype answers alike | must-have | 1 |
| Guards and tests | As a maintainer, I rely on a test that proves each version uses no other, a loud bad-name check, and tests for each start-up path | should-have | 1 |
| Hygiene | As a maintainer, I read current docs and `main`-only CI | should-have | 1 |

## Pulled-in backlog entry 0000049

| Finding | Severity | Decision |
|---------|----------|----------|
| JAVA-01 overflowing version gets 500 | medium | Fix: the filter treats any parse failure as no version. The request gets 404 |
| JAVA-02 encoded version gets v1 headers | low | Fix: the filter reads the path form Spring routes on |
| JAVA-03 stale coverage docs | low | Fix: the measured figures |
| JAVA-04 untested start-up paths | low | Fix: tests for the success path and a rethrown failure |
| JAVA-05 partial branches | info | Fix: a `[::1` case, and a loop with no dead branch in `ErrorBody` |
| JAVA-06 port above 65535 | info | Fix: a port from 1 to 65535 |
| JAVA-07 `master` trigger | info | Fix: `main` only (ADR-0038) |
| JAVA-08 one failed repackage | info | Accept: CI builds from a fresh checkout. The clean clone in P3 shows it |
| JAVA-09 mixed configuration and advice | info | Fix: the advice moves to its own class |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| java-spring-versions | microservice | existing | Serves the users API in v1 and v2 |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Seed users (in memory) | java-spring-versions | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| client | java-spring-versions | REST | `docs/interface-contract.md`, plus the JSON host 400 |

## Stack

| Concern | Decision |
|---------|----------|
| Language | Java 25 |
| Runtime | Tomcat 11 |
| Framework | Spring Boot 4.2 with Spring MVC API versioning |
| Frontend | none |
| Database | none |
| ORM | none |
| Testing | JUnit with MockMvc and JaCoCo |
| IaC | none |
| Cloud | none |
| Compute | local |

## Scenario Paths

1. Happy path: a loopback v1 request gets 200 with retirement headers and `nosniff`.
2. First-run path: start-up maps `v1` and `v2` and stops on a controller in `versions.v01`.
3. Error path: a foreign host gets a JSON 400. An overflowing version gets 404.
4. Cross-session continuity: no state. Each fix commits with its test.
