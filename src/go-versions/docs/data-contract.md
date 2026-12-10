---
title: "Data Contract: Go Versions Prototype"
summary: "Defines the in-memory user records that the Go prototype owns."
status: "draft"
version: "0.1.0"
---
# Data Contract - Go Versions Prototype

**Skill:** [implement](../../../ravintio-north-star/skills/ravintio-implement/SKILL.md)
**Component:** go-versions
**Feature:** 0000003-go-versions
**Owner:** go-versions
**Schema Version:** 0.1.0

> The component holds this data in memory. No database exists.

## Tables

### users (in memory)

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|------------|
| ID | int | no | none | PK |
| GivenName | string | no | none | none enforced |
| FamilyName | string | no | none | none enforced |

**Indexes:**
- A `map[int]User` keyed by `ID`.

**Relationships:**
- None.

**Seed:**

| ID | GivenName | FamilyName |
|----|-----------|-------------|
| 1 | Ada | Lovelace |
| 2 | Alan | Turing |

## Invariants

- Nothing writes to the store after start-up.
- The seed holds only positive ids and non-empty names.
- v1 `name` equals `GivenName`, a space, and `FamilyName`.

## Migration History

| ID | Version | Description | Status | Destructive |
|----|---------|------------|--------|------------|
| M-001 | 0.1.0 | Initial in-memory seed | applied | no |
