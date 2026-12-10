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
| R-001 | technical | `VersionedHandlerMapping` overrides a protected Spring method and registers versions on `DefaultApiVersionStrategy`. A Spring minor release may change either. | medium | medium | `ConventionTest` checks each controller's path and version. ADR-0015 records the coupling. | open |
| R-002 | technical | Spring parses `v1.0` and `v01` as version 1, so a client sees more URLs than the contract lists. | high | low | ADR-0015 records the aliases. A test pins `v1.0` to the v1 shape. | mitigated |
| R-003 | technical | Spring answers an unknown version with 400, and the contract needs 404. | high | medium | An exception handler maps `InvalidApiVersionException` to 404. A system test checks `/api/v9`. | mitigated |
| R-004 | security | A Maven dependency gains a known vulnerability. | low | medium | A vulnerability scan runs in CI. | open |
| R-005 | security | Spring Boot binds to every interface by default. | medium | medium | `application.properties` sets `server.address=127.0.0.1`. | mitigated |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | Maven Central stays reachable from the build host and CI. | No build, no tests. | open |
