---
title: "ADR 0016: In-memory user seed owned by the Spring Boot prototype"
summary: "The java-spring-versions component owns its two-user in-memory seed, and no other component reads it."
status: "accepted"
component: "java-spring-versions"
version: "0.6.0"
---
# ADR-0016 - In-memory user seed owned by the Spring Boot prototype

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000006-java-spring-versions
**Component:** java-spring-versions
**Decided by:** agent
**Date:** 2026-12-10T13:59:37Z

## Context

Every data set maps to one owning component. ADR-0003, ADR-0007, ADR-0009, ADR-0011, and ADR-0013 set this pattern for the earlier prototypes.

## Decision

`java-spring-versions` owns `apiversions.users.SeedUserService`, an in-memory service seeded with two users. Nothing writes to it at run time.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Read another prototype's seed | One source | Couples two components | Breaks one owner per data set |
| Embedded JSON file | Data apart from code | Adds a parse step | The north star asks for minimum logic |

## Affected Components

| Component | Impact |
|-----------|--------|
| java-spring-versions | Owns `SeedUserService` |

## Consequences

**Positive:**
- No storage set-up, and tests run offline.

**Negative:**
- The seed repeats in a sixth place.

**Risks:**
- The seeds drift. The shared contract tests catch a drift in each component.

## Related ADRs

- ADR-0013 - related-to
