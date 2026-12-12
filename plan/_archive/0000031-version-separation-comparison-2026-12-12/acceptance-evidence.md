# Acceptance Evidence - 0000031-version-separation-comparison

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. The tool adds no package |
| Semantic correctness | Pass. 9 of 9 acceptance criteria map to `req-00n` tests in `src/version-separation-metrics/test/` |
| Lint and typecheck | No linter or type checker declared for the tool. `node --check` passes on the three modules |
| Test, clean clone at `0acb082` | All seven prototype suites and 59 tool tests passed, 0 failed |
| Baseline | No baseline failures. No new failing suite |
| Build | No build step. The CLI runs from source |
| Archetype gates | None installed, exit 0 |

Self-correction cycles: 0 in P3. P2 logged one rework, for `#[` attribute lines in REQ-001.

## Security

- Critical 0, high 0, medium 0, low 3. See `plan/current/security-report.md`.

## Execution

- 9 of 9 criteria read `verified` by running the CLI. See `plan/current/verification-report.md`.
- NFR-001: the CLI measured the repo in 0.04 s, under 2 s.
- NFR-002: line coverage is 100% on the three modules. CI gates at 90%.
- No check reported a missing program.

## Result

- FastAPI ranks first with a rank sum of 10. NestJS follows with 13, ASP.NET Core with 14, Laravel with 15, axum with 20, Spring Boot with 22, and Go with 23.
- `docs/version-separation-comparison.md` recommends the FastAPI pattern and names two gaps to close before adoption.

## Docs edit pass

- Scope: the changed docs under `docs/` and `src/version-separation-metrics/README.md`.
- Cycles: 2, then one follow-up that cites each guard test.
- Final `prose-check.mjs` exit code: 0.
