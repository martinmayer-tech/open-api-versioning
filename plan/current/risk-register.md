---
title: "Risk Register - 0000005-dotnet-aspnet-versions"
summary: "Technical, operational, and security risks with their mitigations."
status: "draft"
version: "0.5.0"
---
# Risk Register - 0000005-dotnet-aspnet-versions

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md) (updated by any agent that identifies a new risk)
**Feature:** 0000005-dotnet-aspnet-versions
**Version:** 0.5.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | `Asp.Versioning` parses `v1.0`, `v01`, and `V1` as version 1, so a client sees more URLs than the contract lists. | high | low | ADR-0012 records the aliases. A test pins `v1.0` to the v1 shape. | mitigated |
| R-002 | technical | A controller in a namespace with no `VN` segment gets no version, so it serves no route. | low | low | A test checks that every controller under `Api.Versions` carries one version. | open |
| R-003 | security | A NuGet package gains a known vulnerability. | low | medium | Run `dotnet list package --vulnerable --include-transitive` in P3 and in CI. | mitigated |
| R-004 | technical | .NET 11 ships as STS while the app targets .NET 10 LTS, so `Mvc.Testing` 11 does not fit. | high | low | Pin the 10.0 line of every Microsoft package. ADR-0014 records the target. | mitigated |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | NuGet stays reachable from the build host and CI. | No restore, no tests. | open |
