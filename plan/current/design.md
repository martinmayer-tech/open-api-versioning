# Design - 0000043-metrics-tool-improvement

## Feature
- Problem: a malformed manifest or a symlink can change the ranking in silence, and the evidence predates rows 24 to 30.
- Adoption mode: standard-iterative (signal: 30 archived runs beside eight components)
- Feature ID: 0000043-metrics-tool-improvement
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As a maintainer, I trust that a malformed manifest or a symlink fails loudly.
  - US-002: As a maintainer, I get a one-line error for a bad flag and a read-only `--check`.
  - US-003: As a reader, I see the comparison measure current code and every guard that exists.
  - US-004: As a maintainer, I rely on an exact Node pin, `main`-only CI, and tests for each edge case.
- Acceptance criteria confirmed: 9
- Constraints: the tool reads prototypes and writes only the document block. ADR-0037 sets the method. ADR-0038 sets the closure rule.
- Integrations: none

## Architecture Layer
- Latency target: a full run under 2 seconds on the build host, unchanged
- Availability target: not applicable (CLI)
- Scalability target: not applicable
- Security: no network, no dependency. Cited paths must stay inside the repo root, and the walk skips symlinks. Data classification: public source code.
- Data privacy: no regulated data
- Observability: one-line errors on standard error
- Cost boundary: not constrained
- Measurable target: `node:test` line coverage of 100%, with the 90% gate.

## Engineering Layer
- Stack: Node 24, ES modules, `node:test`, no dependency.
- Components: version-separation-metrics, which measures each prototype.
- Data ownership: version-separation-metrics owns `evidence.json`.
- Deployment: CLI run locally and in CI.
- API versioning: not applicable.
- Dependency order: the code unit and the evidence unit run in parallel on disjoint files. The docs unit follows and regenerates the block.

## Component Paths
- src/version-separation-metrics/
- .github/workflows/version-separation-metrics.yml
- docs/
- plan/
- product.yml

## Scope
- In: the 12 findings of entry 0000051, the follow-ups from rows 24 to 30, and the comparison text that rests on them.
- Out: changes to any prototype.
- Deferred: nothing deferred.

## Assumptions
- The refreshed guards and ranges change the ranking - impact if wrong: the recommendation text stays as it is.

## Risks
- The refreshed evidence changes the recommendation (likelihood medium, impact medium): ADR-0046 records the new order and the reason.
- A strict validator rejects the current evidence (likelihood medium, impact low): the evidence unit follows the same rules.

## Dependencies
- Upstream: row 30 merged.
- Downstream: none. This is the last roadmap row.
- Approved dependencies: none added.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - safe-measurement | ravintio-implement | Measurement fixes with tests |
| REQ-002 - clear-cli | ravintio-implement | CLI fixes with tests |
| REQ-003 - current-evidence | ravintio-implement | Evidence refresh with a check test |
| REQ-004 - hygiene | ravintio-implement | Workflow and test hygiene |

## Repo Instructions
None

## Version
- 0.31.0 (minor bump from 0.30.0)

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 20 Dec 2026 @ 10:13 PM UTC
