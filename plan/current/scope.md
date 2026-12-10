---
title: "Scope - 0000026-go-security"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "draft"
version: "0.17.0"
---
# Scope - 0000026-go-security

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000026-go-security
**Wave:** 1
**Version:** 0.17.0

## In Scope

- `nosniff` on every response and a 64-byte echo cap.
- `app.ListenAddr` and the exit in `cmd/server`.
- A pinned runner, a pinned Go release, and a concurrency group that spares `main`.
- Tests and component docs.

## Out of Scope

- Auth and rate limits (ADR-0004).
- A Host header check and a LAN opt-in.
- Any change to the users contract.

## Deferred

- None.
