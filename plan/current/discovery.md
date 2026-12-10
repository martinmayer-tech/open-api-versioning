---
title: "Discovery - 0000005-dotnet-aspnet-versions"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000005-dotnet-aspnet-versions

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ sits beside plan/_archive/0000004-php-laravel-versions-2026-12-10` |
| Git pre-flight | `claude/zealous-feynman-l3fomx starts at origin/main (PR #5) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.4.0`
- Prior features: `0000004-php-laravel-versions` (2026-12-10) shipped the last row.
- Constraining ADRs: ADR-0001 (one feature per language, shared users contract), ADR-0004 (no auth or rate limiting in local prototypes).
- Component map: `python-fastapi-versions`, `typescript-nestjs-versions`, `go-versions`, and `php-laravel-versions`. Each owns its own in-memory seed.
- .NET toolchain: SDK 10.0.115 with the ASP.NET Core 10.0.15 runtime. NuGet is reachable.
- .NET 10 is the current LTS release. .NET 11 is an STS release, and the host has no .NET 11 SDK.
- Latest packages for `net10.0`: `Asp.Versioning.Mvc` 10.2.1, `Microsoft.AspNetCore.Mvc.Testing` 10.0.16, `xunit.v3` 4.0.4, `xunit.runner.visualstudio` 4.0.2, `Microsoft.NET.Test.Sdk` 18.13.0, `coverlet.msbuild` 10.1.1.
- Spike: `VersionByNamespaceConvention` maps namespace `X.Versions.V1` to version 1. A URL-segment route served `/api/v1` and `/api/v2`, and `/api/v3` returned 404.
- Spike: the segment parser also accepts `v1.0`, `v01`, and `V1` as aliases of version 1.
- Lesson from 0000003: CI must use a toolchain that the scan tools support. .NET 10 has support until November 2028.
- Open backlog: 0000008 (sunset headers). It serves no ASP.NET row, so it stays.
- Baseline: 104 tests passed, 0 failed, in a clean clone.
