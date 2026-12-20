# Security report (0000041-java-spring-improvement)

A read-only subagent reviewed `src/java-spring-versions` in a scratch copy. It sent raw TCP probes to the built jar on a loopback port and stopped the process by its PID.

## Findings

| Finding | Location | Severity | Mitigation |
|---------|----------|----------|------------|
| An encoded or parameterised `/api` segment, such as `/%61pi/v1/` or `/api;x/v1/`, served v1 without the retirement headers | `RetirementHeaderFilter.java` | Medium | Fixed in P3: the filter matches the first segment decoded and without parameters, as Spring does. `LiveServerTest` and `RetirementHeaderFilterTest` cover it |
| Some bad version package names escaped the name check, such as `x.Versions.v1`, `x.versions.vx1`, and an Arabic-Indic digit | `VersionedHandlerMapping.java` | Low | Fixed in P3: any last segment that starts with v and holds a digit, under `versions` in any case, must follow the rule. `ConventionTest` covers 11 names |
| The isolation test skips non-controller types in subpackages and some signature parts | `IsolationTest.java` | Info | Partly mitigated. The source scan covers subfolders and every reference form |
| A `TRACE` error dispatch skips the host filter and echoes the path in the Boot error body | `LocalOnlyFilter.java` | Low | Accepted. Browsers cannot send `TRACE`, so DNS rebinding cannot reach it |
| Tomcat's own 400 page, `OPTIONS *`, and the `TRACE` 405 carry no `nosniff` | Tomcat | Info | Accepted under ADR-0044. `OPTIONS *` returns only `Allow` |
| Tomcat logs an invalid `Host` value once at INFO | Tomcat | Info | Accepted. The app logs no request data |
| `Accept: text/html` on a bad id returns the Whitelabel 406 page | Spring Boot default | Info | Accepted. The page escapes the path and keeps `nosniff` |
| The CycloneDX plugin is pinned by version, not by hash | `.github/workflows/java-spring-versions.yml` | Info | Accepted |

## Probes

- Host: the app sent the 89-byte JSON 400 for bad ports, `127.1`, hex and padded IPv4, and IPv4-mapped IPv6. A trailing dot, an empty host, and a missing host got it too. Tomcat refused zones, percent-encoding, userinfo, Unicode names, two `Host` headers, and mismatched absolute-form targets.
- Forwarded headers did not change the host decision.
- Paths: no probe got a 500. Overflowing, encoded, and Unicode-digit versions got the empty 404. Encoded slashes, backslashes, and NUL got Tomcat's 400.
- `ErrorBody`: a differential fuzz over 500,000 strings found no output over 64 bytes and no split surrogate pair.
- Start-up: a non-loopback `server.address`, in any relaxed property form, exits with status 2 before the port opens.

## Supply chain

- `actions/checkout` tag `v4.4.0` resolves to `11d5960a326750d5838078e36cf38b85af677262`, which matches the workflow pin.
- `actions/setup-java` tag `v6.3.0` resolves to `d1374f8ac74474200d16ef8ecee22c7ae7a51880`, which matches the workflow pin.
- `google/osv-scanner-action` tag `v2.7.1` peels to `32d3cd482bdadfb38b186c0ad1b031902d55d932`, which matches the workflow pin.
- OSV returned no advisory for any of the 34 runtime jars. A control query on an old Tomcat returned 45.
- The Maven wrapper pins its distribution with a SHA-256. No credential appears in the source, pom, or workflow.

## Risk register

- R-001: the alias tests pass, and the F1 fix keeps `v1.0` and `v01` on the headers. Mitigated.
- R-002: Tomcat answers `OPTIONS *` before any filter. ADR-0044 accepts it, and `LocalHostTest` pins it.
- R-003: Tomcat refuses absolute-form mismatches and two `Host` headers. Raw-socket tests pin both. Mitigated.

## Overall rating

Low. No critical, high, or medium finding remains open.
