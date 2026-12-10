---
title: "Discovery - 0000014-dotnet-aspnet-sunset"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000014-dotnet-aspnet-sunset

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/dotnet-aspnet-versions` exists, and the run changes it |
| Git pre-flight | `claude/zealous-feynman-l3fomx` starts at origin/main (PR #13) plus its merge record |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.11.0`. The component version is `0.5.0`.
- Source: backlog 0000008 asks each prototype to mark a retiring version with `Deprecation` and `Sunset` headers.
- Constraining ADRs: ADR-0012 (version convention), ADR-0004 (no auth), ADR-0021 (the shared header values and the per-row split).
- Precedent: 0000010 added the same headers to the FastAPI prototype (ADR-0022).
- `VersionByNamespaceConvention` gives each controller in `Api.Versions.VN` version N. Test projects add a `V3` probe as an application part.
- The URL segment reader also accepts `/api/v1.0/` as version 1, so a plain path prefix would miss that alias.
- The v1 error responses are a 404 and a 400 from `UserResponder`. Routing sends 404 and 405 itself.
- Baseline: pending.
