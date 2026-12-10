---
title: "ADR 0026: ASP.NET Core retirement headers from a namespace class and a version-aware middleware"
summary: "An ASP.NET Core version namespace holds an IVersionRetirement class. One middleware adds the Deprecation and Sunset headers to each response whose URL segment parses to that version."
status: "proposed"
component: "dotnet-aspnet-versions"
version: "0.12.0"
---
# ADR-0026 - ASP.NET Core retirement headers from a namespace class and a version-aware middleware

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000014-dotnet-aspnet-sunset
**Component:** dotnet-aspnet-versions
**Decided by:** agent
**Date:** 2026-12-10T19:47:49Z

## Context

ADR-0021 sets the header values for every prototype. The ASP.NET Core app gives each controller the version that its `Api.Versions.VN` namespace names (ADR-0012). The URL segment reader also reads `/api/v1.0/` as version 1, so a plain path prefix would miss that alias. Routing writes its own 404 and 405 responses.

## Decision

- `Api.Versions.Retirement` holds both times and formats both headers.
- A version namespace may hold one class that implements `IVersionRetirement`. `RetiringVersions` finds it in the application parts by its namespace, as the controller convention does.
- `RetirementHeaders` middleware runs before the endpoint. It parses the segment after `/api/` with the registered `IApiVersionParser`. If that version retires, the middleware sets both headers before the endpoint runs.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| The built-in Asp.Versioning sunset policy | Ships with the library | Sends `Sunset` and a `Link` only on matched endpoints, and keeps the dates in `AppSetup` | Misses errors and breaks the namespace convention |
| A path prefix match on `/api/v1/` | Mirrors ADR-0022 | Misses the `/api/v1.0/` alias that routing serves | Misses a v1 path |
| An action filter on each v1 controller | Lives in the version namespace | Misses routing's 404 and 405 responses | Misses error responses |

## Affected Components

| Component | Impact |
|-----------|--------|
| dotnet-aspnet-versions | Adds `Retirement`, `IVersionRetirement`, `RetiringVersions`, the middleware, and v1's `VersionRetirement` |

## Consequences

**Positive:**
- Every response under a v1 path carries the headers. That covers the aliases and the error responses.

**Negative:**
- The middleware parses the version segment of every `/api/` request.
- The app still serves v1 after the sunset time. No code enforces the sunset.

**Risks:**
- A parser that read `v10` as version 1 would leak the headers. The parser reads the whole segment, and a test checks `/api/v10/`.

## Related ADRs

- ADR-0012 - related-to
- ADR-0021 - related-to
