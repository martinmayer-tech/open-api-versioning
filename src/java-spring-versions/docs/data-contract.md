---
title: "Data Contract: Spring Boot Versions Prototype"
summary: "Defines the in-memory user records that the Spring Boot prototype owns."
status: "draft"
version: "0.1.0"
---
# Data Contract - Spring Boot Versions Prototype

**Skill:** [implement](../../../ravintio-north-star/skills/ravintio-implement/SKILL.md)
**Component:** java-spring-versions
**Feature:** 0000006-java-spring-versions
**Owner:** java-spring-versions
**Schema Version:** 0.1.0

> The component holds this data in memory. No database exists.

## Tables

### users (in memory)

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|------------|
| id | int | no | none | PK |
| givenName | String | no | none | none enforced |
| familyName | String | no | none | none enforced |

**Indexes:**
- A static immutable `Map<Integer, User>` in `SeedUserService`, keyed by `id`.

**Relationships:**
- None.

**Seed:**

| id | givenName | familyName |
|----|-----------|-------------|
| 1 | Ada | Lovelace |
| 2 | Alan | Turing |

## Invariants

- Nothing writes to the store after start-up (ADR-0016).
- The seed holds only positive ids and non-empty names.
- v1 `name` equals `givenName`, a space, and `familyName`.

## Migration History

| ID | Version | Description | Status | Destructive |
|----|---------|------------|--------|------------|
| M-001 | 0.1.0 | Initial in-memory seed | applied | no |
