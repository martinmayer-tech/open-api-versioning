# Acceptance Evidence - 0000006-java-spring-versions

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. The Java list prefers Gradle and marks Maven acceptable. ADR-0015 records the choice |
| Semantic correctness | Pass. 9 of 9 acceptance criteria map to tests tagged `Covers REQ-nnn AC-n` |
| Lint | No Java linter declared. The stack declares none |
| Typecheck | Pass. `javac` compiles main and test sources on Java 25 inside `./mvnw verify` |
| Test, clean clone at `c9aee15` | 178 passed, 0 failed across six components. JaCoCo line coverage 51 of 53 lines, gate 90% |
| Baseline | No baseline failures. No new failing suite |
| Dependency audit | CI runs OSV-Scanner on a CycloneDX SBOM. The proxy blocks `api.osv.dev` locally |
| Build | `./mvnw verify` builds the jar, and a Tomcat start passes |
| Archetype gates | None installed, exit 0 |

Self-correction cycles: 1 (the live test printed to `System.out`, against the Java library standard).

## Security

- Critical 0, high 0, medium 3, low 7, informational 8. See `plan/current/security-report.md`.
- S-001 (medium, open): a `--server.address` flag or `SERVER_ADDRESS` value binds every interface with no warning. The default bind is `127.0.0.1`.
- S-002 (medium, open): the app accepts any `Host` header, so a DNS rebinding page could read the local API. The data is synthetic and read-only.
- S-003 (medium, open): Boot 4.2.0 ships Tomcat 11.0.27, two patches behind Central. The proxy blocked the advisory check.
- S-006 (low, open): Spring's parser serves v1 for `v-1`, `vX1`, and `v1.0.0`. R-002 now lists the wider alias set.

## Execution

- 8 of 9 criteria read `verified` against a live Tomcat server. See `plan/current/verification-report.md`.
- REQ-003 AC-1 ran with a temporary `versions/v3` package in a scratch copy. No other file changed.
- REQ-003 AC-3 is `not-verifiable` by a live run. The app always creates `SeedUserService`, so `ConventionTest` holds the only observation.
- NFR-001: p95 5.75 ms over 100 sequential requests. The target is under 50 ms.
- No check reported a missing program. The session `JAVA_HOME` points at JDK 21, so the baseline command unsets it to use JDK 25.

## Docs edit pass

- Scope: 16 changed docs under `docs/` and `src/java-spring-versions/`.
- 1 cycle and 6 fixes.
- `prose-check.mjs check` and `docs-check.mjs check` exited 0.
