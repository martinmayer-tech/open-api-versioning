---
title: "ADR 0009: In-memory user seed owned by the Go prototype"
summary: "The go-versions component owns its two-user in-memory seed, and no other component reads it."
status: "proposed"
component: "go-versions"
version: "0.3.0"
---
# ADR-0009 - In-memory user seed owned by the Go prototype

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000003-go-versions
**Component:** go-versions
**Decided by:** agent
**Date:** 2026-12-10T12:55:50Z

## Context

Every data set maps to one owning component. ADR-0003 and ADR-0007 set this pattern for the earlier prototypes.

## Decision

`go-versions` owns `users.SeedStore`, an in-memory store seeded with two users. Nothing writes to it at run time.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Read another prototype's seed | One source | Couples two components | Breaks one owner per data set |
| Embedded JSON file | Data apart from code | Adds a parse step | The north star asks for minimum logic |

## Affected Components

| Component | Impact |
|-----------|--------|
| go-versions | Owns `users.SeedStore` |

## Consequences

**Positive:**
- No storage set-up, and tests run offline.

**Negative:**
- The seed repeats in a third place.

**Risks:**
- The seeds drift. The shared contract tests catch a drift in each component.

## Related ADRs

- ADR-0007 - related-to
