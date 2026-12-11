---
title: "ADR 0035: Spring security findings fixed by a loopback check, a host filter, nosniff, an echo cap, and Tomcat 11.0.30"
summary: "The Spring prototype refuses a non-loopback server address and a foreign Host. It sends nosniff, caps the echoed id, patches Tomcat, and pins and schedules CI."
status: "proposed"
component: "java-spring-versions"
version: "0.20.0"
---
# ADR-0035 - Spring security findings fixed by a loopback check, a host filter, nosniff, an echo cap, and Tomcat 11.0.30

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000029-java-spring-security
**Component:** java-spring-versions
**Decided by:** agent
**Date:** 2026-12-11T03:34:18Z

## Context

Backlog 0000022 lists 9 open findings from the 0000006 security review. ADR-0029 sets the shared baseline. Each finding still holds on `main`.

## Decision

| Finding | Outcome | How |
|---------|---------|-----|
| S-001 | fixed | A web server customizer applies `LoopbackAddress` to `server.address`. `Application` exits with status 2 on an address that is not loopback. No opt-in exists, as ADR-0029 sets. |
| S-002 | fixed | `LocalOnlyFilter` allows `localhost`, `127.0.0.1`, and `[::1]` with any port. A foreign or empty `Host` gets a 400. |
| S-003 | fixed | `pom.xml` sets `tomcat.version` to 11.0.30, the newest Tomcat 11 patch on Maven Central. |
| S-004 | fixed | The `INVALID_ID` message quotes at most 64 bytes of the id, cut on a character boundary, then `...`. |
| S-005 | fixed | `LocalOnlyFilter` runs first and sets `nosniff` before the host check. Tomcat's own 400 for a malformed request skips the app. It carries no app data, so this ADR accepts it. |
| S-006 | accepted | ADR-0015 keeps Spring's lenient parser. Spring drops any non-digit prefix after the literal `v` and reads `1.0.0` as 1. The README and the risk record now state this rule. No path rule keys on `/api/v1/` today. |
| S-009 | fixed | Both jobs run on `ubuntu-26.04` and check Java 25. The checkout comment names `v4.4.0`. CI never cancels a run on `main`. The OSV image tag stays as the action release sets it. |
| S-010 | fixed | A weekly `schedule:` runs the workflow, so the scan sees new advisories. |
| S-011 | fixed | `ConventionTest` counts every handler that `versionOf` versions. |

This ADR amends the alias sentence of ADR-0015, which names only `v1.0` and `v01`.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| A strict `ApiVersionParser` that accepts digits only | Closes S-006 | Changes which paths reach a version, so it changes the contract | ADR-0015 and the shared contract keep the aliases |
| `server.error.include-*` and header settings only | No new class | No setting adds `nosniff` or filters `Host` | A filter covers both |
| Spring Security headers | Adds `nosniff` and more | A large dependency for one header, and it changes the default auth | ADR-0004 keeps the prototype without auth |

## Consequences

**Positive:**
- No finding of 0000006 stays open, apart from the accepted alias rule.
- The weekly run catches a new advisory with no code change.

**Negative:**
- A developer can't serve the prototype on a LAN, even on purpose.
- `tomcat.version` needs a manual bump until a Spring Boot release manages a newer Tomcat.

**Risks:**
- A future start path that skips the web server factory would bypass the address check.

## Related ADRs

- ADR-0004 - related-to
- ADR-0015 - amends
- ADR-0029 - implements
- ADR-0034 - related-to
