---
title: "Scope - 0000005-dotnet-aspnet-versions"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "draft"
version: "0.5.0"
---
# Scope - 0000005-dotnet-aspnet-versions

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000005-dotnet-aspnet-versions
**Wave:** 1
**Version:** 0.5.0

## In Scope

- `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}`, each loaded under `/api/vN/`.
- Version controllers routed by the namespace segment `VN` under `Api.Versions`, with `Asp.Versioning.Mvc`.
- One `IUserService` registered in the built-in container.
- A GitHub Actions job that runs `dotnet format --verify-no-changes`, the vulnerable package scan, and the tests with a coverage gate.

## Out of Scope

- Authentication and rate limiting (ADR-0004).
- Write endpoints, persistence, and pagination.
- Header or media-type versioning.
- An OpenAPI UI or Swagger.
- Version aliases such as `v1.0` and `V1` stay as the versioning library parses them. The app adds no rule to reject them.

## Deferred

- `Deprecation` and `Sunset` response headers. Backlog 0000008 tracks them. They block nothing.
