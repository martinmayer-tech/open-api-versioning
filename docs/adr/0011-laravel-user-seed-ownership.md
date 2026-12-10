---
title: "ADR 0011: In-memory user seed owned by the Laravel prototype"
summary: "The php-laravel-versions component owns its two-user in-memory seed, and no other component reads it."
status: "proposed"
component: "php-laravel-versions"
version: "0.4.0"
---
# ADR-0011 - In-memory user seed owned by the Laravel prototype

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000003-php-laravel-versions
**Component:** php-laravel-versions
**Decided by:** agent
**Date:** 2026-12-10T13:12:37Z

## Context

Every data set maps to one owning component. ADR-0003, ADR-0007, and ADR-0009 set this pattern for the earlier prototypes.

## Decision

`php-laravel-versions` owns `App\Users\SeedUserService`, an in-memory service seeded with two users. Nothing writes to it at run time.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Read another prototype's seed | One source | Couples two components | Breaks one owner per data set |
| Embedded JSON file | Data apart from code | Adds a parse step | The north star asks for minimum logic |

## Affected Components

| Component | Impact |
|-----------|--------|
| php-laravel-versions | Owns `SeedUserService` |

## Consequences

**Positive:**
- No storage set-up, and tests run offline.

**Negative:**
- The seed repeats in a fourth place.

**Risks:**
- The seeds drift. The shared contract tests catch a drift in each component.

## Related ADRs

- ADR-0009 - related-to
