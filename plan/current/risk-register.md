---
title: "Risk Register - 0000029-java-spring-security"
summary: "Technical, operational, and security risks with their mitigations."
status: "draft"
version: "0.20.0"
---
# Risk Register - 0000029-java-spring-security

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000029-java-spring-security
**Version:** 0.20.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | Tomcat 11.0.30 breaks a Spring Boot 4.2.0 feature. | low | medium | The full suite runs on it. A patch release keeps the API. | open |
| R-002 | security | A start path binds an address the customizer doesn't see. | low | medium | The customizer runs on every servlet web server factory. A test starts the app with `0.0.0.0`. | open |
| R-003 | technical | The host filter breaks MockMvc tests, which may send no `Host`. | medium | low | The tests send `Host: localhost` where needed. | open |
| R-004 | security | Tomcat answers a malformed request itself, so that response skips the filter. | medium | low | Tomcat's own 400 carries no app data. ADR-0035 accepts it. | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | Maven Central stays reachable from CI. | No build and no scan. | open |
| A-002 | GitHub serves the `ubuntu-26.04` image. | The jobs fail to start. | open |
