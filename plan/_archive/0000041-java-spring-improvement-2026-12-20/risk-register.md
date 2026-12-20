---
title: "Risk Register - 0000041-java-spring-improvement"
summary: "Technical, operational, and security risks with their mitigations."
status: "draft"
version: "0.29.0"
---
# Risk Register - 0000041-java-spring-improvement

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000041-java-spring-improvement
**Version:** 0.29.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A path-form change drops headers from an alias such as `v1.0`. | medium | low | The alias tests stay in the suite. | open |
| R-002 | technical | Tomcat answers `OPTIONS *` before any filter. | medium | low | U1 tries a connector setting. Otherwise ADR-0044 accepts the empty 200. | open |
| R-003 | security | An absolute-form target or two `Host` headers pass the host rule. | low | medium | Tomcat refuses both today, and a raw-socket test pins it. | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | A Tomcat setting or valve can send `OPTIONS *` through the filter chain. | ADR-0044 accepts the empty 200. | open |
