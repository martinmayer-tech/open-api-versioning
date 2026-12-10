---
title: "Scope - 0000014-dotnet-aspnet-sunset"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "draft"
version: "0.12.0"
---
# Scope - 0000014-dotnet-aspnet-sunset

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000014-dotnet-aspnet-sunset
**Wave:** 1
**Version:** 0.12.0

## In Scope

- `Retirement` and its header formats.
- The `VersionRetirement` class in `Api/Versions/V1/VersionRetirement.cs`.
- `IVersionRetirement` and `RetiringVersions`.
- The `RetirementHeaders` middleware in `AppSetup`.
- Tests and component docs.

## Out of Scope

- A `Link` header and a retirement notice page.
- Removing v1, or a change to v2.

## Deferred

- None.
