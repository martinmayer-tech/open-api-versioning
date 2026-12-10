---
title: "ADR 0017: OSV-Scanner as the Java dependency scan"
summary: "CI scans the Spring Boot component's Maven dependencies with OSV-Scanner, which needs no API key."
status: "proposed"
component: "java-spring-versions"
version: "0.6.0"
---
# ADR-0017 - OSV-Scanner as the Java dependency scan

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000006-java-spring-versions
**Component:** java-spring-versions
**Decided by:** agent
**Date:** 2026-12-10T13:59:37Z

## Context

Every earlier prototype runs a known-vulnerability scan in CI. Maven has no built-in audit command like `npm audit` or `composer audit`.

## Decision

- CI runs OSV-Scanner over `src/java-spring-versions`. It resolves the Maven dependency tree and checks it against the OSV database.
- Any known vulnerability fails the job.
- The scan runs in CI only, because the build host cannot reach the OSV API.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| OWASP Dependency-Check | Common in Java projects | Needs an NVD API key, and a first run downloads the full database | A key is a credential, and the prototype holds none |
| Sonatype OSS Index plugin | Maven plugin | Now needs an account token | Same credential problem |
| GitHub Dependabot alerts only | No CI step | Not a gate on the PR | The north star asks for checks that prove the build |

## Affected Components

| Component | Impact |
|-----------|--------|
| java-spring-versions | Adds a scan step to its CI job |

## Consequences

**Positive:**
- No credential, and the scan covers transitive dependencies.

**Negative:**
- The scan depends on the OSV API at run time.

**Risks:**
- An OSV outage fails CI. A rerun clears a transient failure.

## Related ADRs

- ADR-0014 - related-to
