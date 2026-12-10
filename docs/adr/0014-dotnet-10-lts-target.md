---
title: "ADR 0014: .NET 10 LTS as the ASP.NET Core target"
summary: "The ASP.NET Core prototype targets net10.0 and pins every Microsoft package to the 10.0 line."
status: "accepted"
component: "dotnet-aspnet-versions"
version: "0.5.0"
---
# ADR-0014 - .NET 10 LTS as the ASP.NET Core target

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000005-dotnet-aspnet-versions
**Component:** dotnet-aspnet-versions
**Decided by:** agent
**Date:** 2026-12-10T13:37:09Z

## Context

NuGet lists `Microsoft.AspNetCore.Mvc.Testing` 11.0.1, so .NET 11 has shipped. The library policy asks for the latest stable release. The build host offers the .NET 10 SDK only, and its network blocks the .NET install host. .NET 10 is the long-term release.

## Decision

- Both projects target `net10.0`.
- `Microsoft.AspNetCore.Mvc.Testing` stays on the 10.0 line. `Asp.Versioning.Mvc` 10.2.1 targets `net10.0`.
- CI installs the .NET 10 SDK with `actions/setup-dotnet`, pinned to a commit SHA.
- Tests run on Microsoft.Testing.Platform, which `global.json` selects. xunit.v3 4 refuses VSTest on the .NET 10 SDK, so `coverlet.MTP` replaces `coverlet.msbuild`.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| `net11.0` | Newest runtime, as the library policy asks | The host cannot install its SDK, so P2 and P3 could not run | A toolchain constraint, recorded in `ravintio-overrides/library-standards/csharp/quirks.md` |
| Multi-target `net10.0` and `net11.0` | Shows both | Doubles the test matrix | The north star asks for minimum logic |

## Affected Components

| Component | Impact |
|-----------|--------|
| dotnet-aspnet-versions | Sets its runtime and package lines |

## Consequences

**Positive:**
- Support runs to November 2028, and the host can build and test without a new SDK.

**Negative:**
- The prototype does not show .NET 11 features. It needs none.

**Risks:**
- A 10.0 package may lag a fix that ships on 11.0 only. The vulnerable package scan catches a known case.

## Related ADRs

- ADR-0012 - related-to
