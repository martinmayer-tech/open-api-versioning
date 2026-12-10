---
title: "Backlog Entry: 0000021 - ASP.NET Core security findings"
summary: "The open findings from the 0000005 security review of dotnet-aspnet-versions."
status: "open"
priority: "medium"
theme: "security"
---
# Backlog Entry: 0000021 - ASP.NET Core security findings

**Source feature:** 0000005-dotnet-aspnet-versions

**Source phase:** P3

**Deferral source:** human request

**Date filed:** 2026-12-10

---

## Problem

The P3 security review of 0000005 left 6 findings open: S-001, S-002, S-003, S-004, S-008, S-009. The review is at `plan/_archive/0000005-dotnet-aspnet-versions-2026-12-10/security-report.md`. The table lists each open finding. The review holds the full text and the suggested mitigation.

| Finding | Severity | Category | First location named |
|---------|----------|----------|----------------------|
| S-001 | medium | config | `launchSettings.json` |
| S-002 | medium | config | `AllowedHosts` |
| S-003 | low | injection | `Api/Users/ErrorBody.cs:10` |
| S-004 | low | config | `Server: Kestrel` |
| S-008 | low | iac | `.github/workflows/dotnet-aspnet-versions.yml:37` |
| S-009 | low | dependency | `dotnet list package --vulnerable` |

## Suggested Action

Fix each finding that still holds, or accept it in an ADR with the reason. Keep the shared users contract unchanged.

## Why Deferred

The review rated no finding above medium, and ADR-0004 limits the prototypes to local use. The human asked for the security backlog on 2026-12-10.
