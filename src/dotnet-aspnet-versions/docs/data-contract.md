---
title: "Data Contract: ASP.NET Core Versions Prototype"
summary: "Defines the in-memory user records that the ASP.NET Core prototype owns."
status: "draft"
version: "0.1.0"
---
# Data Contract - ASP.NET Core Versions Prototype

**Skill:** [implement](../../../ravintio-north-star/skills/ravintio-implement/SKILL.md)
**Component:** dotnet-aspnet-versions
**Feature:** 0000005-dotnet-aspnet-versions
**Owner:** dotnet-aspnet-versions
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
- A static `Dictionary<int, User>` in `SeedUserService`, keyed by `id`.

**Relationships:**
- None.

**Seed:**

| id | givenName | familyName |
|----|-----------|-------------|
| 1 | Ada | Lovelace |
| 2 | Alan | Turing |

## Invariants

- Nothing writes to the store after construction (ADR-0013).
- The seed holds only positive ids and non-empty names.
- v1 `name` equals `givenName`, a space, and `familyName`.

## Migration History

| ID | Version | Description | Status | Destructive |
|----|---------|------------|--------|------------|
| M-001 | 0.1.0 | Initial in-memory seed | applied | no |
