---
title: "ADR 0019: In-memory user seed owned by the Rust axum prototype"
summary: "The rust-axum-versions component owns its two-user in-memory seed, and no other component reads it."
status: "proposed"
component: "rust-axum-versions"
version: "0.7.0"
---
# ADR-0019 - In-memory user seed owned by the Rust axum prototype

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000007-rust-axum-versions
**Component:** rust-axum-versions
**Decided by:** agent
**Date:** 2026-12-10T14:22:49Z

## Context

Every data set maps to one owning component. ADR-0003, ADR-0007, ADR-0009, ADR-0011, ADR-0013, and ADR-0016 set this pattern for the earlier prototypes.

## Decision

`rust-axum-versions` owns `users::SeedUserService`, an in-memory service seeded with two users. Nothing writes to it at run time.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Read another prototype's seed | One source | Couples two components | Breaks one owner per data set |
| Embedded JSON file | Data apart from code | Adds a parse step | The north star asks for minimum logic |

## Affected Components

| Component | Impact |
|-----------|--------|
| rust-axum-versions | Owns `SeedUserService` |

## Consequences

**Positive:**
- No storage set-up, and tests run offline.

**Negative:**
- The seed repeats in a seventh place.

**Risks:**
- The seeds drift. Each component's own tests assert the seed values, so a drift fails that component's tests.

## Related ADRs

- ADR-0016 - related-to
