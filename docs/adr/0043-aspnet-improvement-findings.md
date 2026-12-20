---
title: "ADR 0043: ASP.NET Core review findings closed"
summary: "Row 28 resolves all 9 findings of backlog entry 0000048. Start-up checks each retirement and version name, and a test proves the versions stay apart."
status: "accepted"
component: "dotnet-aspnet-versions"
version: "0.28.0"
---
# ADR-0043 - ASP.NET Core review findings closed

**Feature:** 0000040-dotnet-aspnet-improvement
**Decided by:** agent
**Date:** 2026-12-20T20:49:58Z

## Context

The code review sweep filed 9 findings for the ASP.NET Core prototype in backlog entry 0000048, all low or info. ADR-0038 sets the closure rule and the host rule. ADR-0040 sets the rule that a broken version unit stops start-up. The comparison lists no ASP.NET Core isolation or bad-name guard.

## Decision

- NET-01: `AppSetup.Build` resolves the retirements once, before the app serves a request. A duplicate names both types.
- Start-up also checks each controller in `Api.Versions`, below it, or in a namespace with a version-like segment. Its namespace must be `Api.Versions.V`, then 1 to 9, then digits (ADR-0040).
- NET-02: the allowlist is an `IReadOnlyList<string>`, and the host filter gets a copy.
- NET-03: an outer middleware answers a foreign host with the JSON `HOST_NOT_ALLOWED` 400 that FastAPI, NestJS, and Go send. The framework host filter stays behind it, with no HTML page.
- NET-04: accepted. An empty id keeps the routing 404, as the unknown-version path does. `component.yml` lists it as a quirk and a test pins it.
- NET-05 to NET-07: the README layout, the test count, and tests for each listed input and branch.
- NET-08: the workflow triggers on `main` only.
- NET-09: a component `nuget.config` clears machine sources and maps every package to nuget.org.
- A test proves that no version namespace names another. The convention test drops its fixed count of two actions.
- Kestrel refuses two `Host` headers and an absolute-form target with a foreign authority. The host rule refuses a foreign `OPTIONS *`. Tests pin each case.
- Row 31 refreshes the ASP.NET Core guard evidence in `evidence.json`, because the metrics component owns that file.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| `IncludeFailureMessage = false` alone | One line | An empty 400 still differs from the other prototypes | ADR-0038 asks for one host rule |
| An optional `{id?}` route for NET-04 | The 400 body for an empty id | Adds a route to each version controller | The unknown-version 404 sets the precedent |
| Replace the framework host filter | One check | Drops a tested framework guard | Two layers cost little |

## Consequences

**Positive:**
- A bad retirement stops the start instead of every request.
- ASP.NET Core proves all three guard kinds once row 31 refreshes the evidence.

**Negative:**
- The host 400 body changes from HTML to JSON.

**Risks:**
- `evidence.json` lists the ASP.NET Core guards as missing until row 31.

## Related ADRs

- ADR-0034 - related-to
- ADR-0038 - related-to
- ADR-0040 - related-to
- ADR-0042 - related-to
