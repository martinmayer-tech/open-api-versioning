---
title: "Scope - 0000016-rust-axum-sunset"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "draft"
version: "0.14.0"
---
# Scope - 0000016-rust-axum-sunset

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000016-rust-axum-sunset
**Wave:** 1
**Version:** 0.14.0

## In Scope

- `Retirement` and its header formats.
- `RETIREMENT` in `src/versions/v1.rs`.
- The `RETIREMENT` associated constant and the generated `retirements()`.
- The `with_retirements` middleware in `app.rs`.
- Tests and component docs.

## Out of Scope

- A `Link` header and a retirement notice page.
- Removing v1, or a change to v2.

## Deferred

- None.
