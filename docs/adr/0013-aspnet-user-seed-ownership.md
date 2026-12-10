---
title: "ADR 0013: In-memory user seed owned by the ASP.NET Core prototype"
summary: "The dotnet-aspnet-versions component owns its two-user in-memory seed, and no other component reads it."
status: "proposed"
component: "dotnet-aspnet-versions"
version: "0.5.0"
---
# ADR-0013 - In-memory user seed owned by the ASP.NET Core prototype

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000005-dotnet-aspnet-versions
**Component:** dotnet-aspnet-versions
**Decided by:** agent
**Date:** 2026-12-10T13:37:09Z

## Context

Every data set maps to one owning component. ADR-0003, ADR-0007, ADR-0009, and ADR-0011 set this pattern for the earlier prototypes.

## Decision

`dotnet-aspnet-versions` owns `Api.Users.SeedUserService`, an in-memory service seeded with two users. Nothing writes to it at run time.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Read another prototype's seed | One source | Couples two components | Breaks one owner per data set |
| Embedded JSON file | Data apart from code | Adds a parse step | The north star asks for minimum logic |

## Affected Components

| Component | Impact |
|-----------|--------|
| dotnet-aspnet-versions | Owns `SeedUserService` |

## Consequences

**Positive:**
- No storage set-up, and tests run offline.

**Negative:**
- The seed repeats in a fifth place.

**Risks:**
- The seeds drift. The shared contract tests catch a drift in each component.

## Related ADRs

- ADR-0011 - related-to
