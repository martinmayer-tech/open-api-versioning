---
title: "ADR 0044: Spring Boot review findings closed"
summary: "Row 29 resolves all 9 findings of backlog entry 0000049 and two gaps from discovery. Version paths stay safe, and a test proves the versions stay apart."
status: "proposed"
component: "java-spring-versions"
version: "0.29.0"
---
# ADR-0044 - Spring Boot review findings closed

**Feature:** 0000041-java-spring-improvement
**Decided by:** agent
**Date:** 2026-12-20T21:14:21Z

## Context

The code review sweep filed 9 findings for the Spring Boot prototype in backlog entry 0000049, one of them medium. Discovery added two gaps. `OPTIONS *` with a foreign host gets 200, and a dot segment carries v1 headers onto a v2 404. ADR-0038 sets the closure rule and the host rule. ADR-0040 sets the rule that a broken version unit stops start-up.

## Decision

- JAVA-01: the retirement filter treats any version parse failure as no version. Spring then raises its own unknown-version error, and the advice answers the contract 404.
- JAVA-02 and the dot-segment gap: the filter reads the raw path through `ServletRequestPathUtils`, as Spring's version resolver does. The headers follow the version Spring resolves from the raw second segment. So `/api/v%31/` carries none, and `/api/v1/../v2/users/1` gets the v1 404 with v1 headers. Spring matches the first segment decoded and without parameters, so `/%61pi/v1/` keeps the headers.
- The host filter answers a foreign host with the JSON `HOST_NOT_ALLOWED` 400 that four other prototypes send. JAVA-06: the port must fall from 1 to 65535.
- `OPTIONS *` with a foreign host: accepted. Tomcat 11 answers it in `CoyoteAdapter` before host mapping, so no filter or valve runs. The 200 carries only an `Allow` header and no user data. A raw-socket test pins it.
- A controller in a package such as `versions.v01` stops start-up with a message that names it (ADR-0040). The check covers any last segment that starts with v and holds a digit, under `versions` in any case.
- A test proves that no version package names another, in its source files and its class signatures.
- JAVA-03 to JAVA-05: the measured figures, start-up tests, a `[::1` case, and a loop in `ErrorBody` with no dead branch.
- JAVA-07: the workflow triggers on `main` only. JAVA-09: the unknown-version advice moves to its own class.
- JAVA-08: accepted. CI builds from a fresh checkout, and the P3 clean clone repeats that.
- Row 31 refreshes the Spring Boot guard evidence in `evidence.json`, because the metrics component owns that file.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Catch only `NumberFormatException` | Narrow | Another parser failure still gives 500 | Any parse failure means no version |
| Accept the encoded alias as a quirk | No code change | A 404 carries v1 headers | The headers must match the routed version |
| ArchUnit for the isolation test | A proven library | Adds a dependency | Java needs a full name or import to reach another package, so a source scan is complete |

## Consequences

**Positive:**
- No version path gets a 500.
- Spring Boot proves all three guard kinds once row 31 refreshes the evidence.

**Negative:**
- The host 400 body changes from empty to JSON.

**Risks:**
- `evidence.json` lists the Spring Boot guards as missing until row 31.

## Related ADRs

- ADR-0015 - related-to
- ADR-0035 - related-to
- ADR-0038 - related-to
- ADR-0043 - related-to
