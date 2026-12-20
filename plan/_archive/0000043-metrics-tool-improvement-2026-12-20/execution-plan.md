# Execution Plan - Metrics tool code improvement

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000043-metrics-tool-improvement
**Version:** 0.31.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-safe-measurement.md](requirements/req-001-safe-measurement.md) | A malformed manifest, a cited path outside the root, or a symlink fails loudly or is skipped by one rule. |
| [req-002-clear-cli.md](requirements/req-002-clear-cli.md) | A bad flag gets a one-line message, `--check` never writes, and the markers match either line ending. |
| [req-003-current-evidence.md](requirements/req-003-current-evidence.md) | The evidence cites current wiring ranges and every guard test that rows 24 to 30 added. |
| [req-004-hygiene.md](requirements/req-004-hygiene.md) | CI pins Node 24 exactly and runs on main only, and each edge case has its own test. |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Quality | node:test line coverage | 100% | `node --test --experimental-test-coverage` |
| NFR-002 | Performance | Full run time | under 2 seconds | the timing test |
| NFR-003 | Security | Reads outside the repo root | none | the outside-path and symlink tests |

## API Summary

No HTTP API. The CLI keeps its flags. A bad flag, `--check --write`, or a malformed manifest exits 1 with one line.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| CLI | `cli.mjs --check` | Read-only drift check | REQ-002 |
| CLI | `cli.mjs --write` | Regenerates the block | REQ-003 |

## Data Model Summary

No change to the data model.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| Evidence entry | version-separation-metrics | id, root, sourceRoots, versionFolders, wiringFiles, retirementFile, addVersion, guards | none |

## Component Interactions

```mermaid
flowchart LR
    E[evidence.json] --> V[validator]
    V --> M[measure.mjs]
    M --> R[rank.mjs]
    R --> C[cli.mjs]
    C --> D[comparison block]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Measurement and CLI | `test/measure.test.mjs`, `test/cli.test.mjs`, `test/workflow.test.mjs`, `test/drift.test.mjs` | U1 |
| Evidence | `test/drift.test.mjs`, a new `test/evidence.test.mjs` | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/version-separation-metrics/measure.mjs` | 5a272fd | U1 |
| `src/version-separation-metrics/cli.mjs` | 5a272fd | U1 |
| `src/version-separation-metrics/test/measure.test.mjs` | 5a272fd | U1 |
| `src/version-separation-metrics/test/cli.test.mjs` | 5a272fd | U1 |
| `src/version-separation-metrics/test/workflow.test.mjs` | 5a272fd | U1 |
| `.github/workflows/version-separation-metrics.yml` | 5a272fd | U1 |
| `src/version-separation-metrics/evidence.json` | 5a272fd | U2 |
| `src/version-separation-metrics/test/evidence.test.mjs` | new | U2 |
| `docs/version-separation-comparison.md` | e5a4e56 | U3 |
| `src/version-separation-metrics/README.md` | 5a272fd | U3 |
| `src/version-separation-metrics/docs/interface-contract.md` | 5a272fd | U3 |
| `src/version-separation-metrics/docs/test-coverage.md` | 5a272fd | U3 |
| `src/version-separation-metrics/component.yml` | 5a272fd | U3 |

## Concurrency plan

Units: U1 (REQ-001, REQ-002, REQ-004), U2 (REQ-003 evidence and its test), U3 (comparison block and text, component and living docs)

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `measure.mjs`, `cli.mjs`, measure, CLI, and workflow tests, workflow | 1 | none | none |
| U2 | none | `evidence.json`, a new evidence test | 1 | none | none |
| U3 | U1, U2 | comparison document, README, component docs, `component.yml`, `docs/` indexes | 2 | Regenerates the block from the final code and evidence | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The refreshed guards and ranges change the ranking. | The recommendation text stays as it is. |

## Open Questions

None.
