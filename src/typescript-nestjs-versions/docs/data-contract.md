---
title: "Data Contract: TypeScript NestJS Versions Prototype"
summary: "Defines the in-memory user records that the NestJS prototype owns."
status: "draft"
version: "0.1.0"
---
# Data Contract - TypeScript NestJS Versions Prototype

**Skill:** [implement](../../../ravintio-north-star/skills/ravintio-implement/SKILL.md)
**Component:** typescript-nestjs-versions
**Feature:** 0000002-typescript-nestjs-versions
**Owner:** typescript-nestjs-versions
**Schema Version:** 0.1.0

> The component holds this data in memory. No database exists.

## Tables

### users (in memory)

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|------------|
| id | number | no | none | PK |
| givenName | string | no | none | none enforced |
| familyName | string | no | none | none enforced |

**Indexes:**
- A `Map` keyed by `id`.

**Relationships:**
- None.

**Seed:**

| id | givenName | familyName |
|----|-----------|-------------|
| 1 | Ada | Lovelace |
| 2 | Alan | Turing |

## Invariants

- Nothing writes to the store after start-up.
- The seed holds only positive ids and non-empty names.
- v1 `name` equals `givenName`, a space, and `familyName`.

## Migration History

| ID | Version | Description | Status | Destructive |
|----|---------|------------|--------|------------|
| M-001 | 0.1.0 | Initial in-memory seed | applied | no |
