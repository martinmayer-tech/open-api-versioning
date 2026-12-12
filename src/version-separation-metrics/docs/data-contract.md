---
title: "Data Contract: Version Separation Metrics"
summary: "Defines evidence.json, the cited manifest that the metrics tool owns."
status: "draft"
version: "0.1.0"
---
# Data Contract - Version Separation Metrics

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Component:** version-separation-metrics
**Feature:** 0000031-version-separation-comparison
**Owner:** version-separation-metrics
**Schema Version:** 0.1.0

> The component holds this data in one JSON file. No database exists.

## Tables

### prototypes (`evidence.json`, array)

| Field | Type | Nullable | Default | Constraints |
|-------|------|----------|---------|------------|
| id | string | no | none | Matches a folder in `src/` |
| root | string | no | none | Repo path of the prototype |
| sourceRoots | string[] | no | none | Paths under `root` that hold app code, tests excluded |
| versionFolders | object | no | none | Keys `v1` and `v2`, each a repo path |
| wiringFiles | object[] | no | none | Each has `path`, a repo path outside the version folders, and optional `lines`, a list of 1-based inclusive ranges |
| retirementFile | string | no | none | Repo path of the v1 retirement declaration |
| addVersion | object[] | no | none | Each step has `step` and `cite`, a repo path |
| guards | object | no | none | Keys `newVersion`, `isolation`, `badName`. Each is a cited test path or null |

**Indexes:**
- None. The array keeps the prototypes in `src/` name order.

**Relationships:**
- Every cited path must exist in the repo.

## Invariants

- The tool reads `evidence.json` and the cited files. It never writes to a prototype.
- Each manual fact carries a `cite` path.

## Migration History

| ID | Version | Description | Status | Destructive |
|----|---------|------------|--------|------------|
| M-001 | 0.1.0 | Initial manifest | applied | no |
