---
title: "Scope - 0000010-python-fastapi-sunset"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "draft"
version: "0.8.0"
---
# Scope - 0000010-python-fastapi-sunset

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000010-python-fastapi-sunset
**Wave:** 1
**Version:** 0.8.0

## In Scope

- `app.core.lifecycle.Retirement` and its header formats.
- `RETIREMENT` in `app/api/v1/__init__.py`.
- `create_app()` reads `RETIREMENT`, and one middleware adds the headers.
- Tests and component docs.

## Out of Scope

- A `Link` header and a retirement notice page.
- Removing v1, or a change to v2.
- A change to the 422 status for a non-integer id.

## Deferred

- None.
