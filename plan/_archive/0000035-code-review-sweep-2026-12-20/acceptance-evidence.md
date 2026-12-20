# Acceptance Evidence - 0000035-code-review-sweep

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. The run adds no package |
| Semantic correctness | Pass. 7 of 7 acceptance criteria verified by a check that reads the artefact |
| Lint and typecheck | Not applicable. The run adds documents only |
| Test, clean clone | All eight suites passed, 0 failed |
| Baseline | No baseline failures. No new failing suite |
| Build | Not applicable |
| Archetype gates | None installed, exit 0 |
| Docs | `docs-check.mjs ship` ok. `consistency-check.mjs` clean |

Self-correction cycles: 0 in P3.

## Security

- This change: critical 0, high 0, medium 0, low 2.
- Pre-existing and filed: one high, S-003, the Laravel lock file advisories. Row 27 runs next. See `plan/current/security-report.md`.

## Execution

- 7 of 7 criteria read `verified`. See `plan/current/verification-report.md`.
- A separate verifier reproduced all 10 high and medium findings on the current code.
- NFR-001: 77 of 77 findings quote evidence.
- NFR-002: 8 of 8 components have a measured coverage figure.
- No check reported a missing program. Two audits could not run: the proxy blocked the Go vulnerability database, and `cargo-audit` was absent. CI runs `govulncheck` and OSV-Scanner for those two.

## Result

- 77 findings: high 1, medium 9, low 40, info 27. Line coverage runs from 93.9% (Laravel) to 100%. Go covers all of `internal/` and 86.2% overall.
- ADR-0038 makes the host rule apply to every prototype and drops `master` from each workflow. It also moves the Laravel row to the front.

## Docs edit pass

- Scope: `docs/code-quality-baseline.md`, ADR-0038, and `docs/architecture-overview.md`.
- Cycles: 2. The pass fixed three wrong facts.
- Final `prose-check.mjs` exit code: 0.
