---
title: "Scope - 0000001-python-fastapi-versions"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "draft"
version: "0.1.0"
---
# Scope - 0000001-python-fastapi-versions

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000001-python-fastapi-versions
**Wave:** 1
**Version:** 0.1.0

## In Scope

- `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` in the `python-fastapi-versions` component.
- Discovery of `vN` packages under `app/api/` by the `vN` naming rule.
- One shared `UserService` that FastAPI `Depends` injects into every version.
- The FastAPI OpenAPI document at `/openapi.json`, using the FastAPI default.
- A GitHub Actions job that runs the component tests.

## Out of Scope

- Authentication.
- Rate limiting. The prototype runs on a local host only.
- Write endpoints, persistence, and pagination.
- Header or media-type versioning.
- Version retirement headers. The story map records this as a gap.

## Deferred

- `Deprecation` and `Sunset` response headers. Blocks nothing.
