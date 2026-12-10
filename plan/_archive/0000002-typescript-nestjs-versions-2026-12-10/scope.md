---
title: "Scope - 0000002-typescript-nestjs-versions"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "draft"
version: "0.1.0"
---
# Scope - 0000002-typescript-nestjs-versions

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000002-typescript-nestjs-versions
**Wave:** 1
**Version:** 0.2.0

## In Scope

- `GET /api/v1/users/:id` and `GET /api/v2/users/:id` with NestJS URI versioning and the global prefix `api`.
- Version modules loaded from `src/versions/v*/` by folder convention.
- One `UserService` provided by `UsersCoreModule` and injected into each version controller.
- A GitHub Actions job that runs typecheck and tests.

## Out of Scope

- Authentication and rate limiting (ADR-0004).
- Write endpoints, persistence, and pagination.
- Header or media-type versioning.
- An OpenAPI UI.

## Deferred

- `Deprecation` and `Sunset` response headers. Backlog 0000008 tracks them. They block nothing.
