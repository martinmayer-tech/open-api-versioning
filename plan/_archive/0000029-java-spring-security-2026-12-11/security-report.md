# Security Report - 0000029-java-spring-security

**Scope:** the change in this run: `Application.java`, `LocalOnlyFilter.java`, `LoopbackAddress.java`, `LoopbackGuard.java`, `users/ErrorBody.java`, `pom.xml`, and the workflow. The reviewer ran live probes against the packaged app on `127.0.0.1:18800`.

## Backlog 0000022 findings

| Finding | Outcome | Evidence |
|---------|---------|----------|
| 0000006 S-001 open bind address | fixed | The app exits 2 on a `server.address` beyond loopback, from the command line or the environment |
| 0000006 S-002 any `Host` accepted | fixed | A foreign or empty `Host` gets a 400 with no body |
| 0000006 S-003 Tomcat 11.0.27 | fixed | The jar holds Tomcat 11.0.30. A test fails below it |
| 0000006 S-004 unbounded echo | fixed | The message quotes at most 64 bytes in whole characters |
| 0000006 S-005 no `nosniff` | fixed | Every response from the app carries `nosniff`, the host filter 400 and the error dispatch included |
| 0000006 S-006 understated aliases | accepted | ADR-0035, the README, the contract, and the risk record state the full alias rule |
| 0000006 S-009 floating runner and comment | fixed | `ubuntu-26.04` twice, the Java 25 check, the `v4.4.0` comment, and the `main` guard |
| 0000006 S-010 scan only on change | fixed | A weekly cron runs the workflow and its scan |
| 0000006 S-011 narrow convention count | fixed | `ConventionTest` counts by `versionOf`, and it found the probe v3 the old filter missed |

## Findings in this run

| ID | Finding | Location | Severity | Mitigation | Status |
|----|---------|----------|----------|------------|--------|
| S-001 | Tomcat answers a malformed URL with its own HTML 400 and no `nosniff`. | Tomcat connector | Low | The page names no version and quotes no input | accepted |
| S-002 | `localhost` passes by name. Tomcat binds what the resolver returns for it. | `LoopbackAddress.java` | Low | The hosts file belongs to the local machine owner | accepted |
| S-003 | `tomcat.version` needs a manual bump until Spring Boot manages a newer Tomcat. | `pom.xml` | Low | The weekly scan reports a new Tomcat advisory | accepted |
| S-004 | No auth and no rate limit, unchanged by this run. | Whole app | Low | ADR-0004 | accepted |

No finding is critical, high, or medium. No credential, path traversal, or injection sink exists in the change. The JSON body escapes the echoed id, and the cap bounds it.

## Risk register

| Risk | Status in code |
|------|----------------|
| R-001 Tomcat 11.0.30 breaks Spring Boot 4.2.0 | Mitigated. The full suite passed on it. |
| R-002 a start path the customizer misses | Mitigated. The guard runs on every web server factory, and the command line and environment forms both exit 2. |
| R-003 the host filter breaks MockMvc tests | Mitigated. A test-only customizer sends `Host: localhost`. |
| R-004 Tomcat's own 400 skips the filter | Open and accepted as S-001. |

## Overall risk

Low. The run closes the network exposure, patches Tomcat, adds a host filter, and adds `nosniff`.

## Top actions before production

- Add auth before any exposure beyond loopback (ADR-0004).
- Set a strict `ApiVersionParser` if a path rule ever keys on `/api/v1/`.
