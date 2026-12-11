---
title: "Discovery - 0000028-dotnet-aspnet-security"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000028-dotnet-aspnet-security

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/dotnet-aspnet-versions` exists, and the run changes it |
| Git pre-flight | `claude/zealous-feynman-l3fomx` starts at origin/main (PR #21) plus its merge record |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.18.0`. The component version is `0.6.0`.
- Source: backlog 0000021 lists 6 open findings from the 0000005 security review.
- Constraining ADRs: ADR-0004 (no auth), ADR-0029 (the shared hardening baseline).
- Each finding still holds on `main`:
  - S-001: `--urls http://0.0.0.0:5055` binds every interface. No code refuses it.
  - S-002: no `AllowedHosts` exists, so any `Host` value gets a 200.
  - S-003: `ErrorBody.InvalidId` echoes the raw id with no length cap.
  - S-004: every response carries `Server: Kestrel` and no `nosniff`.
  - S-008: the workflow runs on `ubuntu-latest`, the checkout comment names `v4`, and `cancel-in-progress` is true on `main`.
  - S-009: `dotnet list package --vulnerable` scans NuGet packages only, not the shared framework.
- The last green `main` run used `ubuntu-26.04`, SDK 10.0.405, and runtime 10.0.16.
- The build host runs SDK 10.0.115 and runtime 10.0.15. The session can't reach the .NET release feed.
- Baseline: pending.
