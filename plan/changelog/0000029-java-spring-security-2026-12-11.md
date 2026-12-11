# Changelog (0000029-java-spring-security, 11 Dec 2026)

**Feature:** Spring security findings
**Version:** 0.20.0
**PR:** [#23](https://github.com/martinmayer-tech/open-api-versioning/pull/23). The north-star skill sets the link in its post-merge commit

## What changed

- `LoopbackGuard` applies `LoopbackAddress` to `server.address` before Tomcat binds. `Application` exits with status 2 on an address that is not loopback.
- `LocalOnlyFilter` runs first. It sets `nosniff` on every response, then answers 400 to a `Host` other than `localhost`, `127.0.0.1`, or `[::1]`.
- The `INVALID_ID` message quotes at most 64 bytes of the rejected id, in whole characters, then `...`.
- `pom.xml` sets `tomcat.version` to 11.0.30. A test fails on an older Tomcat.
- The workflow runs both jobs on `ubuntu-26.04`, checks Java 25, runs every week, and never cancels a run on `main`.
- `ConventionTest` counts every handler that `versionOf` versions. The docs state the full version alias rule.
- ADR-0035 records the outcome of each finding. The component version is 0.8.0.

## Why

Backlog 0000022 held 9 open findings from the 0000006 security review. ADR-0029 sets one hardening baseline for every prototype. This row closes the Spring entry.

## Deviations

- MockMvc sends no `Host` header, so the host filter refused every MockMvc test. A test-only `LocalHostMockMvc` customizer now sends `Host: localhost`. `LocalHostTest` covers the filter over raw TCP.
- The wider convention filter found 3 versioned handlers, not 2. The imported `probe.versions.v3` controller is the one the prefix filter missed. REQ-003 AC-3 now expects 3.
- S-006 stays accepted. ADR-0015 keeps Spring's lenient parser, and ADR-0035 records the full alias rule.

## Validation results

- 478 tests pass across seven components in a clean clone. The JaCoCo gate in `pom.xml` passes.
- Live checks verified 9 of 9 acceptance criteria against the packaged app.
- Security review: 8 findings fixed and 1 accepted. No finding sits above low.

## Skipped phases

None.
