---
title: "Scope - 0000028-dotnet-aspnet-security"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "draft"
version: "0.19.0"
---
# Scope - 0000028-dotnet-aspnet-security

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000028-dotnet-aspnet-security
**Wave:** 1
**Version:** 0.19.0

## In Scope
- `nosniff` on every response, no `Server` header, and a 64-byte echo cap.
- A host filter for local names and an address check at start.
- A pinned runner and SDK band, and a concurrency group that spares `main`.
- Tests and component docs.

## Out of Scope
- Auth and rate limits (ADR-0004).
- A LAN opt-in.
- Any change to the users contract.

## Deferred
- None.
