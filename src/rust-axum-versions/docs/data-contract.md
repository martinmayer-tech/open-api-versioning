---
title: "Data Contract: Rust axum Versions Prototype"
summary: "Defines the in-memory user records that the Rust axum prototype owns."
status: "draft"
version: "0.1.0"
---
# Data Contract - Rust axum Versions Prototype

**Skill:** [implement](../../../ravintio-north-star/skills/ravintio-implement/SKILL.md)
**Component:** rust-axum-versions
**Feature:** 0000007-rust-axum-versions
**Owner:** rust-axum-versions
**Schema Version:** 0.1.0

> The component holds this data in memory. No database exists.

## Tables

### users (in memory)

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|------------|
| id | u32 | no | none | PK |
| given_name | String | no | none | none enforced |
| family_name | String | no | none | none enforced |

**Indexes:**
- A `match` on `id` in `SeedUserService::find`.

**Relationships:**
- None.

**Seed:**

| id | given_name | family_name |
|----|------------|-------------|
| 1 | Ada | Lovelace |
| 2 | Alan | Turing |

## Invariants

- Nothing writes to the store after start-up (ADR-0019).
- The seed holds only positive ids and non-empty names.
- v1 `name` equals `given_name`, a space, and `family_name`.
- v2 serialises `given_name` as `givenName` and `family_name` as `familyName`.

## Migration History

| ID | Version | Description | Status | Destructive |
|----|---------|------------|--------|------------|
| M-001 | 0.1.0 | Initial in-memory seed | applied | no |
