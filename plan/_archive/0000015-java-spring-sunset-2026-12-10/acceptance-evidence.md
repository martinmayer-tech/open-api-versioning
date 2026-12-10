# Acceptance Evidence - 0000015-java-spring-sunset

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency |
| Semantic correctness | Pass. 6 of 6 acceptance criteria map to tests in `src/test/java/apiversions/versions/RetirementTest.java` and `RetirementHeaderTest.java` |
| Lint and typecheck | The stack declares none beyond `javac` in `./mvnw verify`, which compiles clean |
| Test, clean clone at `491a306` | 315 passed, 0 failed across seven components. Spring line coverage 97.8% (87 of 89 lines) |
| Baseline | No baseline failures. No new failing suite |
| Build | `./mvnw package` builds the jar, and it serves both versions |
| Archetype gates | None installed, exit 0 |

Self-correction cycles: 0.

## Security

- Critical 0, high 0, medium 0, low 8. See `plan/current/security-report.md`.
- The header values come from a compiled bean, so no request data reaches a header.
- Every path that reaches v1, the `v1.0` and `v01` aliases included, carries both headers. A 405 and an unmapped v1 path carry them too.

## Execution

- 6 of 6 criteria read `verified` against the built jar. See `plan/current/verification-report.md`.
- REQ-002 AC-2 ran with a temporary `v3` package in a scratch copy. No other file changed.
- NFR-001: the live server test kept its p95 assertion under 50 ms.
- No check reported a missing program.

## Docs edit pass

- Scope: the changed docs under `docs/` and `src/*/`, including the scope fixes in five other components.
- 1 cycle and 7 fixes. The main fix: ADR-0027 now names the exact path pattern the filter matches.
- `prose-check.mjs check` and `docs-check.mjs check` exited 0.
