# Execution Plan - code review sweep

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000035-code-review-sweep
**Version:** 0.23.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | Docs units with RED and GREEN |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-component-review-entries.md](requirements/req-001-component-review-entries.md) | Eight backlog entries hold verified findings and a coverage figure, one per component. |
| [req-002-improvement-baseline-adr.md](requirements/req-002-improvement-baseline-adr.md) | ADR-0038 sets the shared rules that rows 24 to 31 follow. |
| [req-003-quality-baseline-doc.md](requirements/req-003-quality-baseline-doc.md) | One living doc shows coverage and finding counts for every component. |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Quality | Evidence per finding | 100% of findings quote evidence | P3 checks every entry |
| NFR-002 | Quality | Coverage figure per component | 8 of 8 components | P3 checks every entry |

## API Summary

No API. The run writes documents only.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| none | - | - | - |

## Data Model Summary

No data model.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| none | - | - | - |

## Component Interactions

```mermaid
flowchart LR
    R[Eight reviewers] --> E[Eight backlog entries]
    E --> D[docs/code-quality-baseline.md]
    A[ADR-0038] --> D
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Backlog entries | none found in component test folders. The pack tests read fixtures only | U1 |
| New living doc | none found | U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `plan/backlog/` entries | new | U1 |
| `plan/backlog/index.md` | 26c148f | U1 |
| `docs/adr/0038-code-improvement-baseline.md` | new | U2 |
| `docs/code-quality-baseline.md` | new | U3 |
| `docs/manifest/code-quality-baseline.yml` | new | U3 |
| `docs/decisions-index.md` | 5a272fd | U3 |
| `docs/manifest/README.md` | 5a272fd | U3 |
| `docs/architecture-overview.md` | 5a272fd | U3 |

## Concurrency plan

Units: U1 (REQ-001 review entries), U2 (REQ-002 baseline ADR), U3 (REQ-003 quality baseline doc and living docs)

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `plan/backlog/` entries and index | 1 | - | `plan/backlog/.next-id` |
| U2 | none | `docs/adr/0038-*` | 1 | - | none |
| U3 | U1, U2 | `docs/code-quality-baseline.md`, its manifest, `docs/` indexes | 2 | Reads the U1 counts and links U2 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Each toolchain runs offline or through the allowed registries | That component gets an estimate |

## Open Questions

None.
