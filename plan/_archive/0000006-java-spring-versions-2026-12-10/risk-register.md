---
title: "Risk Register - 0000006-java-spring-versions"
summary: "Technical, operational, and security risks with their mitigations."
status: "draft"
version: "0.6.0"
---
# Risk Register - 0000006-java-spring-versions

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md) (updated by any agent that identifies a new risk)
**Feature:** 0000006-java-spring-versions
**Version:** 0.6.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | `VersionedHandlerMapping` overrides a protected Spring method and registers versions on `DefaultApiVersionStrategy`. A Spring minor release may change either. | medium | medium | `ConventionTest` checks each controller's path and version. ADR-0015 records the coupling. Its filter misses a nested `versions.vN` package (S-011). | open |
| R-002 | technical | Spring's version parser drops non-digit prefixes, so `v1.0`, `v-1`, and `vX1` all serve version 1 (S-006). | high | low | ADR-0015 records the aliases. A test pins `v1.0` to the v1 shape. A custom parser would remove them. | open |
| R-003 | technical | Spring answers an unknown version with 400, and the contract needs 404. | high | medium | An exception handler maps `InvalidApiVersionException` to 404. A system test checks `/api/v9`. | mitigated |
| R-004 | security | A Maven dependency gains a known vulnerability. | low | medium | A vulnerability scan runs in CI. | open |
| R-005 | security | Spring Boot binds to every interface by default. | medium | medium | `application.properties` sets `server.address=127.0.0.1`. A flag or environment variable can still bind every interface with no warning (S-001). | mitigated |
| R-006 | security | The app accepts any `Host` header, so DNS rebinding can reach a local server (S-002). | low | medium | Loopback bind only. A Host allowlist filter is a production action. | open |
| R-007 | security | Boot 4.2.0 ships Tomcat 11.0.27, two patches behind Maven Central (S-003). | medium | medium | The CI OSV scan reads the SBOM. Pin `tomcat.version` if an advisory lists a fix. | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | Maven Central stays reachable from the build host and CI. | No build, no tests. | open |
