---
title: "Scope - 0000031-version-separation-comparison"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "draft"
version: "0.22.0"
---
# Scope - 0000031-version-separation-comparison

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000031-version-separation-comparison
**Wave:** 1
**Version:** 0.22.0

## In Scope
- The `version-separation-metrics` tool, its tests, and `evidence.json`.
- `docs/version-separation-comparison.md` with the ranking and one recommendation.
- A CI job that runs the tests and `--check`.
- A downloadable report with the same ranking.

## Out of Scope
- Any change to the seven prototypes.
- Runtime timing of start-up or tests (story map gap).
- Header or media-type versioning, which no prototype uses.

## Deferred
- None.
