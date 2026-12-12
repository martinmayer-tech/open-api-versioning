# Design - 0000031-version-separation-comparison

## Feature
- Problem: A team that picks one of the seven prototypes has no measured basis for which one separates versions best.
- Adoption mode: standard-iterative (signal: 21 archived runs and seven prototypes in `src/`)
- Feature ID: 0000031-version-separation-comparison
- Version: 0.22.0 (minor bump from 0.21.0)
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As a maintainer, I run one command that measures how each prototype separates versions, so that the ranking rests on numbers from the code
  - US-002: As an architect, I read a ranked comparison, so that I can pick the approach that is easiest to maintain and govern
  - US-003: As a maintainer, I get a CI job that fails when the comparison no longer matches the code, so that the document stays true
- Acceptance criteria confirmed: 6
- Constraints: no prototype changes. No npm dependency.
- Integrations: none

## Architecture Layer
- Latency target: the CLI measures all seven prototypes in under 2 s on the CI runner
- Availability target: not applicable, local tool
- Scalability target: not applicable, local tool
- Security: no auth (ADR-0004). The tool makes no network call and writes only to standard output, or to the document with `--write`.
- Data privacy: no regulated data
- Observability: the CLI names each fault on standard error and exits 1
- Cost boundary: not constrained

## Engineering Layer
- Stack: Node.js 22, ES modules, `node:test`, no dependencies
- Components: `version-separation-metrics`: measures, ranks, and checks the comparison document
- Data ownership: `version-separation-metrics` owns `evidence.json`. It reads the prototypes and never writes to them.
- Deployment: none. CI runs it.
- `evidence.json` lists each prototype: its version folders, its wiring files, its add-a-version steps, and its guard tests. Each fact cites a repo path.
- The tool measures each criterion from the code where it can:
  - Central version references: code lines outside the version folders that name a version, comments excluded.
  - Wiring size: non-blank, non-comment lines in the wiring files.
  - Version module size: non-blank, non-comment lines in the v2 folder.
  - Retirement locality: whether the v1 retirement declaration sits inside the v1 folder.
  - Add-a-version steps: edits outside the new folder plus extra commands, from the cited manifest.
  - Guard rails: the count of guard kinds that a cited test proves.
- The rank of a prototype on a criterion is its position, with ties sharing the lower rank. The total is the sum of its criterion ranks. The lowest total wins. A tie goes to fewer add-a-version steps, then to fewer central references.
- `--check` compares the generated block in `docs/version-separation-comparison.md` with fresh output and exits 1 on any difference. `--write` rewrites that block.
- The CLI exits 1 and names the path when a cited file does not exist.

## Component Paths
- src/version-separation-metrics/
- .github/workflows/version-separation-metrics.yml
- docs/
- plan/
- product.yml

## Scope
- In: the tool, its tests, the comparison document, a CI job, and a downloadable report
- Out: any prototype change, runtime benchmarks, and header or media-type versioning
- Deferred: none

## Assumptions
- Static measures stand in for maintenance cost - impact if wrong: the ranking misses a cost that only shows at run time. The document states this limit.
- Comment markers suffice to exclude comments - impact if wrong: a docstring counts as a reference. A unit test covers each language's markers.

## Risks
- The manifest's manual facts go stale. Likelihood medium, impact medium. Mitigation: the CLI fails on a missing cited path, and `--check` runs in CI.
- One criterion dominates the ranking. Likelihood medium, impact low. Mitigation: rank sums cap each criterion's sway, and the document shows each criterion's rank.

## Dependencies
- Upstream: the seven prototypes as merged on `main`
- Downstream: none
- Approved dependencies: none

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - measured-evidence | ravintio-implement | TDD loop for each measure and the CLI |
| REQ-002 - ranked-comparison | ravintio-implement | TDD loop for the rank sums and the document block |
| REQ-003 - drift-guard | ravintio-implement | Tests for `--check` and the workflow |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 01:39 AM UTC
