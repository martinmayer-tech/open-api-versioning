---
title: "Scope - 0000025-typescript-nestjs-security"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "draft"
version: "0.16.0"
---
# Scope - 0000025-typescript-nestjs-security

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000025-typescript-nestjs-security
**Wave:** 1
**Version:** 0.16.0

## In Scope

- No `X-Powered-By`, `nosniff` on every response, and `ParseUserIdPipe`.
- `.npmrc` with `ignore-scripts=true`.
- A pinned runner, a Node version check, and a concurrency group.
- Tests and component docs.

## Out of Scope

- Auth and rate limits (ADR-0004).
- `helmet` and a Host header check.
- Any change to the users contract.

## Deferred

- None.
