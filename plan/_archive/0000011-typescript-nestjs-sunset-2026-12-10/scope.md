---
title: "Scope - 0000011-typescript-nestjs-sunset"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "draft"
version: "0.9.0"
---
# Scope - 0000011-typescript-nestjs-sunset

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000011-typescript-nestjs-sunset
**Wave:** 1
**Version:** 0.9.0

## In Scope

- `Retirement` and its header formats.
- `RETIREMENT` in `src/versions/v1/version.module.ts`.
- `loadRetirements` in the version loader.
- The Express middleware in `configureApp`.
- Tests and component docs.

## Out of Scope

- A `Link` header and a retirement notice page.
- Removing v1, or a change to v2.

## Deferred

- None.
