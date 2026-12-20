# Acceptance evidence (0000041)

## Checks

| Check | Result |
|-------|--------|
| Library audit | No dependency added |
| Requirement coverage | 8 of 8 criteria map to named tests |
| Lint and typecheck | `javac` compiles the app and tests in `./mvnw verify`. The project declares no separate linter |
| Tests | Full repo suite at P2 passed. Clean clone of HEAD after the P3 fixes: Spring 201 passed, metrics 59 passed |
| Coverage | 100% of lines, 153 of 153, and 66 of 68 branches, against the 90% gate |
| Supply chain | All three action SHAs match their tags. OSV reports no advisory |
| Metrics drift guard | `cli.mjs --check` exits 0 |
| Archetype gates | none installed |

Self-corrections: 3. Each has a Rework line or commit in the build log:
- the bad-name message that named literal versions and counted as a central reference
- the encoded `/api` segment that dropped the retirement headers
- the bad version package names that escaped the name check

## Security

The fresh-context review rated the overall risk low. No critical or high finding. The agent fixed both findings test-first:
- Medium: `RetirementHeaderFilter.java` matches the first segment decoded and without parameters.
- Low: `VersionedHandlerMapping.java` checks any last segment that starts with v and holds a digit.

Accepted items:
- `OPTIONS *`, which Tomcat answers before any filter, with only an `Allow` header
- the `TRACE` error dispatch, which browsers cannot send
- Tomcat's own responses without `nosniff`

## Execution

The agent ran the built jar on loopback ports 18091 and 18092. `curl` and raw TCP observed each outcome:
- REQ-001: overflowing, encoded, and dot-segment versions got the right headers or none. `/%61pi/v1/users/1` got 200 with both v1 headers.
- REQ-002: a foreign host got the JSON 400 with `nosniff`. `localhost:99999` got 400. The three loopback names got 200.
- REQ-002 AC-3: `OPTIONS *` got 200 with only `Allow`. ADR-0044 accepts this failed outcome.

Test runs cover the rest:
- REQ-003 AC-2 is not-verifiable live, because a live jar cannot load a planted controller. `ApplicationTest` covers it.
- REQ-003 AC-1 and REQ-004 rest on `IsolationTest`, `BuildTest`, and file inspection.

## Search evidence

No program was missing. The agent found `java`, `curl`, and `nc` on `PATH`.

## Docs edit pass

A fresh-context subagent edited 3 changed docs in 1 cycle. It fixed two claims that went further than the code: Tomcat answers `OPTIONS *`, and only four other prototypes send the JSON host body. The final `prose-check.mjs` exit code was 0.

## Deviations

- Tomcat answers `OPTIONS *` before any filter, so REQ-002 AC-3 cannot pass. ADR-0044 accepts it.
- U1 and U2 ran on private copies of the component, because Maven shares one `target` folder.
