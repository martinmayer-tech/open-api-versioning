---
title: "Risk Register - 0000040-dotnet-aspnet-improvement"
summary: "Technical, operational, and security risks with their mitigations."
status: "draft"
version: "0.28.0"
---
# Risk Register - 0000040-dotnet-aspnet-improvement

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000040-dotnet-aspnet-improvement
**Version:** 0.28.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | The start-up checks reject the `Fixtures/V3` test namespace. | medium | low | The checks cover only `Api.Versions`, and the fixture tests run in the suite. | open |
| R-002 | technical | The component `nuget.config` breaks a locked restore in CI. | low | medium | The agent runs a locked restore and the clean clone before merge. | open |
| R-003 | security | An absolute-form target or two `Host` headers pass the host rule. | low | medium | Kestrel refuses both today, and a raw-socket test pins it. | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | A component `nuget.config` with `<clear/>` restores the same lock files. | CI restore fails until the config names the source key. | open |
