---
title: "Data Contract: Python FastAPI Versions Prototype"
summary: "Defines the in-memory user records that the FastAPI prototype owns."
status: "draft"
version: "0.1.0"
---
# Data Contract - Python FastAPI Versions Prototype

**Skill:** [implement](../../../ravintio-north-star/skills/ravintio-implement/SKILL.md)
**Component:** python-fastapi-versions
**Feature:** 0000001-python-fastapi-versions
**Owner:** python-fastapi-versions
**Schema Version:** 0.1.0

> The component holds this data in memory. No database exists.

## Tables

### users (in memory)

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|------------|
| id | int | no | none | PK, positive |
| given_name | str | no | none | non-empty |
| family_name | str | no | none | non-empty |

**Indexes:**
- A dict keyed by `id`.

**Relationships:**
- None.

**Seed:**

| id | given_name | family_name |
|----|-----------|-------------|
| 1 | Ada | Lovelace |
| 2 | Alan | Turing |

## Invariants

- Nothing writes to the store after start-up.
- v1 `name` equals `given_name`, a space, and `family_name`.

## Migration History

| ID | Version | Description | Status | Destructive |
|----|---------|------------|--------|------------|
| M-001 | 0.1.0 | Initial in-memory seed | applied | no |
