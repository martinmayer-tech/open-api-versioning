---
title: "Feature Brief - version separation comparison"
summary: "A ranked, evidence-based comparison of how the seven prototypes separate API versions, with one recommendation."
status: "approved"
version: "0.22.0"
---
# Feature Brief - version separation comparison

**Feature ID:** 0000031-version-separation-comparison

## Business Goal

Tell a team which of the seven prototypes separates major API versions best, and so is easiest to maintain and govern. The ranking rests on numbers measured from the code and on cited tests and ADRs, not on opinion.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Measured evidence | As a maintainer, I run one command that measures how each prototype separates versions, so that the ranking rests on numbers from the code | must-have | 1 |
| Ranked comparison | As an architect, I read a ranked comparison with one recommendation, so that I can pick the approach that is easiest to maintain and govern | must-have | 1 |
| Drift guard | As a maintainer, I get a CI job that fails when the comparison no longer matches the code, so that the document stays true | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All | The tool tests and the drift check pass in CI |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| version-separation-metrics | cli-tool | new | Measure version separation in each prototype from a cited evidence manifest, rank the prototypes, and check the comparison document |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Evidence manifest (`evidence.json`) | version-separation-metrics | none |

The tool reads the seven prototypes' source files. It never writes to them.

### Integration Points

None.

## Stack

| Concern | Decision |
|---------|----------|
| Language | JavaScript (ES modules) |
| Runtime | Node.js 22 |
| Framework | none |
| Frontend | none |
| Database | none |
| ORM | none |
| Testing | `node:test` |
| IaC | none |
| Cloud | none |
| Compute | local process |
| CI | GitHub Actions |
| Build target | local |

## Scope Boundaries

### In Scope
- A zero-dependency Node.js tool that measures each prototype and ranks them.
- `docs/version-separation-comparison.md`: the ranking, the evidence, and one recommendation.
- A CI job that runs the tool tests and checks the document against the tool output.
- A downloadable report with the same ranking.

### Out of Scope
- Any change to the seven prototypes.
- Runtime performance benchmarks of the prototypes.
- Header or media-type versioning, which no prototype uses.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Latency | The tool measures all seven prototypes in under 2 s | The system test times the CLI run |
| Availability | Not applicable, local tool | None |
| Throughput | Not applicable | None |
| Security | No network access and no writes outside its output | Tests and code review |

## Constraints and Assumptions

### Constraints
- The tool adds no npm dependency.
- Every manual fact in the manifest cites a file in the repo.

### Assumptions
- Static measures stand in for maintenance cost. The document states this limit.

## Scenario Paths

**Happy path:**

> The maintainer runs the CLI from the repo root. It prints the metrics table and the ranking, and the document matches.

**First-run path:**

> A fresh clone needs only Node.js 22. The tool has no install step.

**Error / sad path:**

> A cited path no longer exists, or the document differs from the tool output. The CLI names the fault and exits 1.

**Cross-session continuity:**

> The tool keeps no state. An interrupted run leaves nothing to recover.

## Acceptance Criteria

- [ ] The CLI prints one metrics row per prototype, measured from the code and the manifest.
- [ ] The CLI exits 1 and names the path when a cited file does not exist.
- [ ] The CLI ranks the prototypes by the sum of their per-criterion ranks, with a stated tie-break.
- [ ] `docs/version-separation-comparison.md` holds the ranking, cited evidence per criterion, and one recommendation.
- [ ] `--check` exits 1 when the document's generated block differs from the tool output.
- [ ] A CI job runs the tool tests and `--check` on each pull request.
