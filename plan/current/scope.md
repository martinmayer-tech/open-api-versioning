---
title: "Scope - 0000006-java-spring-versions"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "draft"
version: "0.6.0"
---
# Scope - 0000006-java-spring-versions

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000006-java-spring-versions
**Wave:** 1
**Version:** 0.6.0

## In Scope

- `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}`, each loaded under `/api/vN/`.
- Version controllers routed by the package segment `vN` under `apiversions.versions`, with Spring Framework 7 API versioning.
- One `UserService` bean that Spring injects into each controller.
- A GitHub Actions job that runs the Maven build, the tests with a JaCoCo coverage gate, and a vulnerability scan.

## Out of Scope

- Authentication and rate limiting (ADR-0004).
- Write endpoints, persistence, and pagination.
- Header or media-type versioning.
- An OpenAPI UI and Spring Boot Actuator.
- Version aliases such as `v1.0` and `v01` stay as Spring parses them. The app adds no rule to reject them.

## Deferred

- `Deprecation` and `Sunset` response headers. Backlog 0000008 tracks them. They block nothing.
