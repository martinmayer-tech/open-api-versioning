# Acceptance Evidence - 0000029-java-spring-security

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new package. Tomcat moves from 11.0.27 to 11.0.30, a patch of a managed dependency |
| Semantic correctness | Pass. 9 of 9 acceptance criteria map to tests in `HardeningTest.java`, `LocalHostTest.java`, `LoopbackAddressTest.java`, `StartCheckTest.java`, `BuildTest.java`, and `ConventionTest.java` |
| Lint and typecheck | `mvnw verify` compiles with no error |
| Test, clean clone at `ca69659` | 478 passed, 0 failed across seven components. The JaCoCo gate in `pom.xml` passes |
| Baseline | No baseline failures. No new failing suite |
| Build | `mvnw package` builds the jar, and it serves both versions on loopback |
| Archetype gates | None installed, exit 0 |

Self-correction cycles: 3. MockMvc sent no `Host`, the convention count rose to 3, and an acceptance line broke the sentence limit.

## Security

- Critical 0, high 0, medium 0, low 4. See `plan/current/security-report.md`.
- 8 findings of backlog 0000022 end fixed, and S-006 ends accepted in ADR-0035.

## Execution

- 9 of 9 criteria read `verified` against the packaged app. See `plan/current/verification-report.md`.
- NFR-001: the live server test kept its p95 assertion under 50 ms.
- No check reported a missing program.

## Docs edit pass

- Scope: the changed docs under `docs/`, `src/java-spring-versions/`, and the changelog.
- 1 cycle and 4 fixes. The main fix named the ADR as the actor in the S-005 row.
- `prose-check.mjs check` and `docs-check.mjs check` exited 0.
