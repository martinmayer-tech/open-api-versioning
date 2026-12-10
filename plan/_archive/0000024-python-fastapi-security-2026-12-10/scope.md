---
title: "Scope - 0000024-python-fastapi-security"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "draft"
version: "0.15.0"
---
# Scope - 0000024-python-fastapi-security

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000024-python-fastapi-security
**Wave:** 1
**Version:** 0.15.0

## In Scope

- The docs routes off, id bounds, and `nosniff` on every response.
- The `python -m app` launcher with its loopback guard.
- Hashed, split locks, the hardened workflow, and the OSV-Scanner job.
- Tests and component docs.

## Out of Scope

- Auth and rate limits (ADR-0004).
- A Host header check. No FastAPI finding names it.
- A start on a LAN address.
- Any change to the users contract.

## Deferred

- None.
