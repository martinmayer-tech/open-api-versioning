---
title: "Scope - 0000012-go-sunset"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "draft"
version: "0.10.0"
---
# Scope - 0000012-go-sunset

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000012-go-sunset
**Wave:** 1
**Version:** 0.10.0

## In Scope

- `Retirement` and its header formats.
- A `versions.Retire` call in `internal/versions/v1/v1.go`.
- `Retire`, `Retirements`, and `AllRetirements` in the `versions` package.
- `app.NewWith`, which wraps each retiring version's handler.
- Tests and component docs.

## Out of Scope

- A `Link` header and a retirement notice page.
- Removing v1, or a change to v2.

## Deferred

- None.
