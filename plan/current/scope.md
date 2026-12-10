---
title: "Scope - 0000015-java-spring-sunset"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "draft"
version: "0.13.0"
---
# Scope - 0000015-java-spring-sunset

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000015-java-spring-sunset
**Wave:** 1
**Version:** 0.13.0

## In Scope

- `Retirement` and its header formats.
- a `VersionRetirement` bean in `src/main/java/apiversions/versions/v1/V1Retirement.java`.
- `VersionRetirement` and the v1 `V1Retirement` bean.
- The `RetirementHeaderFilter` servlet filter.
- Tests and component docs.

## Out of Scope

- A `Link` header and a retirement notice page.
- Removing v1, or a change to v2.

## Deferred

- None.
