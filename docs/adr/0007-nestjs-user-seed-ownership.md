---
title: "ADR 0007: In-memory user seed owned by the NestJS prototype"
summary: "The typescript-nestjs-versions component owns its two-user in-memory seed, and no other component reads it."
status: "accepted"
component: "typescript-nestjs-versions"
version: "0.1.0"
---
# ADR-0007 - In-memory user seed owned by the NestJS prototype

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000002-typescript-nestjs-versions
**Component:** typescript-nestjs-versions
**Decided by:** agent
**Date:** 2026-12-10T04:36:13Z

## Context

Every data set maps to one owning component. ADR-0003 set the same pattern for the FastAPI prototype.

## Decision

`typescript-nestjs-versions` owns an in-memory repository seeded with two users. Nothing writes to it at run time.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Read the FastAPI seed | One source | Couples two components | Breaks one owner per data set |
| SQLite file | Real storage | Adds a driver | The north star asks for minimum logic |

## Affected Components

| Component | Impact |
|-----------|--------|
| typescript-nestjs-versions | Owns `InMemoryUserRepository` |

## Consequences

**Positive:**
- No storage set-up, and tests run offline.

**Negative:**
- The seed repeats the FastAPI seed in a second place.

**Risks:**
- The two seeds drift. The shared contract tests catch a drift in each component.

## Related ADRs

- ADR-0003 - related-to
