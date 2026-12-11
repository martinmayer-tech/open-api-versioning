---
title: "Risk Register - 0000028-dotnet-aspnet-security"
summary: "Technical, operational, and security risks with their mitigations."
status: "draft"
version: "0.19.0"
---
# Risk Register - 0000028-dotnet-aspnet-security

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000028-dotnet-aspnet-security
**Version:** 0.19.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | security | A configuration source binds an address the check doesn't read. | low | medium | The check reads each key the host and Kestrel read. A test covers each key. | open |
| R-002 | technical | The host filter breaks the test server, which sends `Host: localhost`. | low | low | `localhost` stays allowed. | open |
| R-003 | technical | The echo cap splits a multi-byte character. | medium | low | The cap counts whole characters. A test covers it. | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | NuGet stays reachable from CI. | No restore and no scan. | open |
| A-002 | `setup-dotnet` serves the `10.0.4xx` band. | The job fails at set-up. | open |
