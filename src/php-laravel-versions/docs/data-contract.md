---
title: "Data Contract: PHP Laravel Versions Prototype"
summary: "Defines the in-memory user records that the Laravel prototype owns."
status: "draft"
version: "0.1.0"
---
# Data Contract - PHP Laravel Versions Prototype

**Skill:** [implement](../../../ravintio-north-star/skills/ravintio-implement/SKILL.md)
**Component:** php-laravel-versions
**Feature:** 0000004-php-laravel-versions
**Owner:** php-laravel-versions
**Schema Version:** 0.1.0

> The component holds this data in memory. No database exists.

## Tables

### users (in memory)

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|------------|
| id | int | no | none | PK |
| givenName | string | no | none | none enforced |
| familyName | string | no | none | none enforced |

**Indexes:**
- A PHP array of `User` objects keyed by `id`.

**Relationships:**
- None.

**Seed:**

| id | givenName | familyName |
|----|-----------|-------------|
| 1 | Ada | Lovelace |
| 2 | Alan | Turing |

## Invariants

- Nothing writes to the store after construction.
- The seed holds only positive ids and non-empty names.
- v1 `name` equals `givenName`, a space, and `familyName`.

## Migration History

| ID | Version | Description | Status | Destructive |
|----|---------|------------|--------|------------|
| M-001 | 0.1.0 | Initial in-memory seed | applied | no |
