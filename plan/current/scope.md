---
title: "Scope - 0000003-go-versions"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "draft"
version: "0.3.0"
---
# Scope - 0000003-go-versions

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000003-go-versions
**Wave:** 1
**Version:** 0.3.0

## In Scope

- `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}`, each mounted under `/api/vN/`.
- Version packages that register themselves in `init()`, with a generated blank-import file.
- One `users.Service` interface passed to each version factory.
- A GitHub Actions job that runs `go vet`, the stale-file check, tests, and `govulncheck`.

## Out of Scope

- Authentication and rate limiting (ADR-0004).
- Write endpoints, persistence, and pagination.
- Header or media-type versioning.
- An OpenAPI UI.
- A third-party router or framework. Go 1.22 `net/http` patterns cover the routes.

## Deferred

- `Deprecation` and `Sunset` response headers. Backlog 0000008 tracks them. They block nothing.
