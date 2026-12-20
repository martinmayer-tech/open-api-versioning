---
title: "Backlog Entry: 0000049 - Java Spring Boot review findings"
summary: "Verified engineering, coverage, and security findings for Java Spring Boot, for pickup by roadmap row 29."
status: "open"
priority: "medium"
theme: "code-improvement"
---
# Backlog Entry: 0000049 - Java Spring Boot review findings

**Source feature:** 0000035-code-review-sweep

**Source phase:** P2

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-20

---

## Problem

The code review sweep found the issues below in `src/java-spring-versions/`. Each row quotes its evidence.

### Summary
- Measured line coverage: 95.1% (136 of 143 lines, JaCoCo 0.8.16 as configured in pom.xml) via `env -u JAVA_HOME ./mvnw -q -B verify`, read from target/site/jacoco/jacoco.csv. The pom's 90% gate passed.
- Tests: 107 passed / 0 failed / 0 errors (45 test methods, 14 suites, surefire-reports), same command. The first run failed at `spring-boot-maven-plugin:repackage` ("zip file is empty") after all tests passed. A second run passed with exit 0. See JAVA-08.
- Dependency audit: 39 resolved runtime artifacts (`mvnw dependency:list -DincludeScope=runtime`) sent to the OSV querybatch API: 0 known vulnerabilities. Tomcat 11.0.30, Spring Framework 7.1.0, Jackson 3.1.8, Logback 1.6.6.
- Findings: high 0, medium 1, low 3, info 5.

### Findings
| ID | Severity | Category | Location | Finding | Evidence | Suggested fix |
|----|----------|----------|----------|----------|----------|---------------|
| JAVA-01 | medium | engineering | src/main/java/apiversions/RetirementHeaderFilter.java:62-66 | A version segment whose number overflows an int makes the filter throw. The request gets a 500 and an ERROR stack trace, not the contract's 404 for an unknown version. `retirementFor` catches only `IllegalStateException`, but `SemanticApiVersionParser` throws `NumberFormatException` (an `IllegalArgumentException`). | Live run on port 18089: `GET /api/v99999999999999999999/users/1` -> `HTTP/1.1 500`, and the same for `/api/v2147483648/users/1` and `/api/v1.2147483648/users/1`. Log: `java.lang.NumberFormatException: For input string: "99999999999999999999"` ... `at apiversions.RetirementHeaderFilter.retirementFor(RetirementHeaderFilter.java:63)`. Code: `} catch (IllegalStateException notAVersion) {` | Catch `IllegalArgumentException` too, or `RuntimeException`. Add a test that `/api/v99999999999999999999/users/1` returns 404 with an empty body. Once the filter passes the request on, check that Spring's own version resolution also gives 404 and not 500. That part is unverified. |
| JAVA-02 | low | engineering | src/main/java/apiversions/RetirementHeaderFilter.java:49 | The filter reads the decoded path, but Spring's path-segment version resolver does not match the encoded segment. A percent-encoded version therefore gets v1's Deprecation and Sunset headers on a 404 that Spring answers as an unknown version. | `GET /api/v%31/users/1` -> `HTTP/1.1 404`, `Deprecation: @1796083200`, `Sunset: Wed, 30 Jun 2027 23:59:59 GMT`, `Content-Length: 0`. `UrlPathHelper.defaultInstance.getPathWithinApplication(request)` decodes the path. | Match the version on the same path form Spring uses, for example `ServletRequestPathUtils`/`UrlPathHelper` with `setUrlDecode(false)`. Or record this as an accepted alias quirk in ADR-0035 and the README. |
| JAVA-03 | low | engineering | src/java-spring-versions/docs/test-coverage.md:3,5; src/java-spring-versions/component.yml (quality.testCoverage) | The coverage figures and test count in the docs no longer match the build. | Doc: `97.8%, 87 of 89 lines` and `**Test count:** 68`. component.yml: `unit: 96`. Measured: 136/143 = 95.1%, with 107 test executions from 45 methods. | Update both files from the current JaCoCo report and surefire counts. |
| JAVA-04 | low | coverage | src/main/java/apiversions/Application.java:13-17,23,25,31 | The success path of `start` (`return 0`), `main`, and the rethrow of a startup failure that is not a `Refused` have no tests. Application accounts for all 7 missed lines in the bundle. | jacoco.xml: lines 13, 14, 15, 17, 23, and 31 show missed instructions (`mi`>0). Line 25 has 1 of 2 branches missed: the loop never reaches `cause == null`. | Add a test that `start` returns 0 for `--server.address=127.0.0.1 --server.port=0`, then close the context. Add a test that a non-loopback failure, such as an invalid property, is rethrown. |
| JAVA-05 | info | coverage | src/main/java/apiversions/LoopbackAddress.java:18; src/main/java/apiversions/VersionedHandlerMapping.java:31; src/main/java/apiversions/users/ErrorBody.java:31 | Three branches are partly covered. In LoopbackAddress, no test passes an address with only a leading `[` (such as `[::1`). In VersionedHandlerMapping, no test runs with a strategy that is not a `DefaultApiVersionStrategy`. In ErrorBody, the loop exit `i < raw.length()` can never be false, because `echo` only enters the loop when the id is over the cap, so the loop always breaks. The ErrorBody branch is dead code, not a test gap. | jacoco.xml: `LoopbackAddress.java 18 mb 1 cb 3`, `VersionedHandlerMapping.java 31 mb 1 cb 1`, `ErrorBody.java 31 mb 1 cb 1`. | Add a `[::1` case to LoopbackAddressTest. Optionally write the ErrorBody loop as `while (true)` or a bounded loop. |
| JAVA-06 | info | security | src/main/java/apiversions/LocalOnlyFilter.java:23 | The Host allowlist accepts any port of 1 to 5 digits, including ports above 65535. This has no security impact, because the host part is strict. | `Host: localhost:99999` -> `HTTP/1.1 200`. Pattern: `(:[0-9]{1,5})?$` | None needed. Optionally parse the port and check it is at most 65535. |
| JAVA-07 | info | security | .github/workflows/java-spring-versions.yml:4-5,10-11,24-25 | The triggers include `master`, but only `main` is exempt from `cancel-in-progress`. The repo has no `master` branch (`git branch -a` lists only `origin/main`), so this has no effect today. | `branches: [ main, master ]` and `cancel-in-progress: ${{ github.ref != 'refs/heads/main' }}` | Drop `master` from the triggers. |
| JAVA-08 | info | engineering | src/java-spring-versions/pom.xml (spring-boot-maven-plugin) | Unverified. The first `verify` failed at repackage after all tests passed. The cause is unknown, possibly stale jars in target/ (0.6.0, 0.7.0, and 0.8.0 jars present) or a transient write. It did not happen again on the second run. | `Execution repackage of goal org.springframework.boot:spring-boot-maven-plugin:4.2.0:repackage failed: Error reading archive file: zip file is empty` | Watch for it in CI. `./mvnw clean verify` avoids stale target/ state. |
| JAVA-09 | info | engineering | src/main/java/apiversions/WebConfig.java:13-15 | One class is both a `@Configuration` and a `@RestControllerAdvice`, which mixes bean wiring with web error handling. | `@Configuration(proxyBeanMethods = false)` and `@RestControllerAdvice` on `WebConfig` | Optionally move `unknownVersion()` into its own `@RestControllerAdvice` class. |

### Not findings
- ADR-0035 S-001: `LoopbackGuard` and `LoopbackAddress` refuse an empty or wildcard `server.address`, and `StartCheckTest` proves exit status 2. IPv4-mapped and bracketed IPv6 loopback forms parse correctly through `InetAddress.ofLiteral`.
- S-002/S-005: `LocalOnlyFilter` runs at `HIGHEST_PRECEDENCE` and sets nosniff before the Host check. A live run showed nosniff on every response, including 400, 404, 500, and Spring's error dispatch. `LocalOnlyFilter` refuses foreign, suffixed, and missing Host headers (LocalHostTest).
- S-003: the resolved Tomcat is 11.0.30. OSV reports 0 vulnerabilities across 39 runtime artifacts.
- S-004: the code caps the `INVALID_ID` echo at 64 UTF-8 bytes on code point boundaries, and Jackson JSON-escapes it (`"€"` echoed correctly).
- S-006 (accepted alias rule): `/api/v-1`, `/api/v1.0`, and `/api/v01` reach v1, and `/api/V1` gives 404, as the README states.
- `UserId` accepts only 1 to 9 ASCII digits, so it cannot overflow. Leading zeros (`01`, `000000001`) resolve to user 1, which is consistent with the parser's documented rule.
- Workflow: top-level `permissions: contents: read`. The workflow pins every action to a 40-hex SHA with an exact release comment. It sets `persist-credentials: false`. No `${{ }}` interpolation of untrusted input appears in `run:` steps. It checks Java 25, runs weekly, produces a CycloneDX SBOM plus OSV scan, and sets timeouts.
- Supply chain: the Maven Wrapper pins Maven 3.10.2 by `distributionSha256Sum` (only-script). The Spring Boot parent manages all versions. The enforcer requires Java 25 or newer. Maven itself offers no per-artifact hash lock, so a missing lock file is not a finding.
- No credentials found in the component or its workflow.
- The README matches the code for layout, run, test, versioning, and retirement behaviour.

## Suggested Action

Roadmap row 29 (`0000041-java-spring-improvement`) picks up this entry. Check each finding again on `main`. Fix it test-first, or accept it in the row ADR under ADR-0038.

## Why Deferred

ADR-0038 gives each component its own row. This row reviews and does not fix.
