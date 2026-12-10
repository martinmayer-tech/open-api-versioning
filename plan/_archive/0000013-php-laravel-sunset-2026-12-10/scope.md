---
title: "Scope - 0000013-php-laravel-sunset"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "draft"
version: "0.11.0"
---
# Scope - 0000013-php-laravel-sunset

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000013-php-laravel-sunset
**Wave:** 1
**Version:** 0.11.0

## In Scope

- `Retirement` and its header formats.
- The `Retirement` that `app/Versions/V1/retirement.php` returns.
- `VersionServiceProvider::retirements` and the `RetiringVersions` binding.
- The `AddRetirementHeaders` global middleware in `bootstrap/app.php`.
- Tests and component docs.

## Out of Scope

- A `Link` header and a retirement notice page.
- Removing v1, or a change to v2.

## Deferred

- None.
