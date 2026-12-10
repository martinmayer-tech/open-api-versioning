---
title: "Scope - 0000004-php-laravel-versions"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "draft"
version: "0.4.0"
---
# Scope - 0000004-php-laravel-versions

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000004-php-laravel-versions
**Wave:** 1
**Version:** 0.4.0

## In Scope

- `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}`, each loaded under `/api/vN/`.
- Version route files loaded from `app/Versions/V*/routes.php` by folder convention.
- One `UserService` interface bound in the Laravel container.
- A GitHub Actions job that runs `composer validate`, `composer audit`, and the tests with a coverage gate.

## Out of Scope

- Authentication and rate limiting (ADR-0004).
- Write endpoints, persistence, and pagination.
- Header or media-type versioning.
- An OpenAPI UI.
- The full Laravel skeleton. Laravel 13 boots with no `config/` folder, so the app holds only what it uses.

## Deferred

- `Deprecation` and `Sunset` response headers. Backlog 0000008 tracks them. They block nothing.
