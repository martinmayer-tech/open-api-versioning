# Design - 0000035-code-review-sweep

## Feature
- Problem: rows 24 to 31 need verified findings and measured coverage for each component before any fix starts.
- Adoption mode: standard-iterative (signal: 22 archived runs beside eight components in `src/`)
- Feature ID: 0000035-code-review-sweep
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As a maintainer, I read one entry per component with verified findings and coverage, so that each fix starts from evidence.
  - US-002: As a maintainer, I read one ADR with the shared rules for rows 24 to 31, so that every component meets one bar.
  - US-003: As a reader, I see coverage and finding counts for every component on one page, so that I can compare them and track progress.
- Acceptance criteria confirmed: 7
- Constraints: no application code changes in this row. No contract change. ADR-0004 stands.
- Integrations: none

## Architecture Layer
- Latency target: not applicable (documentation only)
- Availability target: not applicable
- Scalability target: not applicable
- Security: no auth (ADR-0004). Data classification: public demo data. Reviewers never copy a credential and report only its path.
- Data privacy: no regulated data
- Observability: standard defaults
- Cost boundary: eight review subagents in one batch
- Measurable target: every component gets a coverage figure or a marked estimate, and each finding cites evidence.

## Engineering Layer
- Stack: Markdown. Each component's own toolchain measures coverage.
- Components: repo docs (ADR-0038, quality baseline doc). `plan/backlog` (eight entries).
- Data ownership: none. Each entry names one component and writes nothing in it.
- Deployment: none
- API versioning: not applicable
- Dependency order: reviews, then entries, then ADR-0038, then the doc.

## Component Paths
- plan/
- docs/
- product.yml

## Scope
- In: eight reviews, eight backlog entries, ADR-0038, `docs/code-quality-baseline.md` and its manifest, index links.
- Out: any fix to a component. Rows 24 to 31 own the fixes.
- Deferred: nothing deferred.

## Assumptions
- Each toolchain runs offline or through the allowed registries - impact if wrong: that component gets an estimate, not a measurement.

## Risks
- A reviewer reports a false finding (likelihood medium, impact low): each finding must quote evidence, and the improvement row checks it again on `main`.
- A coverage tool needs a host outside the allowlist (likelihood medium, impact low): the entry records an estimate.

## Dependencies
- Upstream: rows 1 to 31 merged.
- Downstream: rows 24 to 31.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - component-review-entries | ravintio-implement | Docs unit with RED and GREEN on docs-check |
| REQ-002 - improvement-baseline-adr | ravintio-plan | ADR written in P1 |
| REQ-003 - quality-baseline-doc | ravintio-implement | Docs unit with a manifest |

## Repo Instructions
None

## Version
- 0.23.0 (minor bump from 0.22.0)

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 20 Dec 2026 @ 07:03 PM UTC
