---
title: "ADR 0003: In-memory user seed owned by the FastAPI prototype"
summary: "The python-fastapi-versions component owns its two-user in-memory seed, and no other component reads it."
status: "proposed"
component: "python-fastapi-versions"
version: "0.1.0"
---
# ADR-0003 - In-memory user seed owned by the FastAPI prototype

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000001-python-fastapi-versions
**Component:** python-fastapi-versions
**Decided by:** agent
**Date:** 2026-12-09T22:58:22Z

## Context

Every data set maps to one owning component. The prototype needs read data and no storage.

## Decision

`python-fastapi-versions` owns an in-memory repository seeded with two users. Nothing writes to it at run time.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| SQLite file | Real storage | Adds a driver and a schema | The north star asks for minimum logic |
| Shared seed file for all prototypes | One source | Couples components | Breaks one owner per data set |

## Affected Components

| Component | Impact |
|-----------|--------|
| python-fastapi-versions | Owns `InMemoryUserRepository` |

## Consequences

**Positive:**
- No storage set-up, and tests run offline.

**Negative:**
- Data resets on each start.

**Risks:**
- None beyond the prototype scope.
