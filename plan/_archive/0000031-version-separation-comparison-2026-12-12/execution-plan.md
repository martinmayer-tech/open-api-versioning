# Execution Plan - version separation comparison

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000031-version-separation-comparison
**Version:** 0.22.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-measured-evidence.md](requirements/req-001-measured-evidence.md) | Six measures per prototype from the code and a cited manifest |
| [req-002-ranked-comparison.md](requirements/req-002-ranked-comparison.md) | Rank sums, the tie-break, and the comparison document |
| [req-003-drift-guard.md](requirements/req-003-drift-guard.md) | `--check`, `--write`, and the CI job |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | CLI run time on the repo | Under 2 s | The CLI system test times the run |
| NFR-002 | Quality | Test coverage | 90% of lines | `node --test --experimental-test-coverage` in CI |

## API Summary

No HTTP API. The CLI is the interface.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| CLI | `cli.mjs` | Print the metrics block | REQ-001 |
| CLI | `cli.mjs --write` | Rewrite the document block | REQ-003 |
| CLI | `cli.mjs --check` | Exit 1 when the document block is stale | REQ-003 |

## Data Model Summary

The full schema is in `src/version-separation-metrics/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| Prototype evidence | version-separation-metrics | id, versionFolders, wiringFiles, addVersion, guards | Cites repo paths |

## Component Interactions

```mermaid
flowchart LR
    E[evidence.json] --> M[measure.mjs]
    P[Prototype sources] --> M
    M --> R[rank.mjs]
    R --> B[render block]
    B --> C{cli.mjs}
    C -->|print| O[stdout]
    C -->|--write or --check| D[docs/version-separation-comparison.md]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test files | `node --test src/version-separation-metrics/test/` runs them. The pack job globs `ravintio-north-star/tests/*.test.mjs` only, so it skips them | U1 |
| New workflow job | none found for `version-separation-metrics.yml` | U3 |
| Prototype files | none found. The tool reads them only | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/version-separation-metrics/measure.mjs` | new | U1 |
| `src/version-separation-metrics/evidence.json` | new | U1 |
| `src/version-separation-metrics/test/measure.test.mjs` | new | U1 |
| `src/version-separation-metrics/rank.mjs` | new | U2 |
| `src/version-separation-metrics/test/rank.test.mjs` | new | U2 |
| `src/version-separation-metrics/cli.mjs` | new | U2 |
| `src/version-separation-metrics/test/cli.test.mjs` | new | U2 |
| `docs/version-separation-comparison.md` | new | U2 |
| `.github/workflows/version-separation-metrics.yml` | new | U3 |
| `src/version-separation-metrics/test/workflow.test.mjs` | new | U3 |
| `src/version-separation-metrics/README.md` | new | U4 |
| `src/version-separation-metrics/docs/` | new | U4 |
| `docs/component-registry.md` | 26c148f | U4 |
| `docs/decisions-index.md` | 26c148f | U4 |
| `docs/architecture-overview.md` | 26c148f | U4 |
| `docs/dependency-graph.md` | 26c148f | U4 |
| `product.yml` | 26c148f | U4 |

## Concurrency plan

Units: U1 (REQ-001 measured evidence), U2 (REQ-002 ranked comparison), U3 (REQ-003 drift guard), U4 (living docs)

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `measure.mjs`, `evidence.json`, their tests | 1 | Every later unit reads the measures | none |
| U2 | U1 | `rank.mjs`, `cli.mjs`, the document, their tests | 2 | Ranks the U1 measures | none |
| U3 | U2 | The workflow and its test | 3 | Runs the U2 `--check` | none |
| U4 | U3 | `docs/` indexes, component docs, README, `product.yml` | 4 | Documents the final state of U1 to U3 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Static measures stand in for maintenance cost | The ranking misses a run-time cost |

## Open Questions

None.
