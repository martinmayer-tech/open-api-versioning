---
title: "Feature Brief - ASP.NET Core code improvement"
summary: "Resolve each finding of backlog entry 0000048 for the ASP.NET Core prototype under ADR-0038."
status: "approved"
version: "0.28.0"
---
# Feature Brief - ASP.NET Core code improvement

**Feature ID:** 0000040-dotnet-aspnet-improvement

## Business Goal

The review found that a bad retirement declaration breaks every request instead of the start. It also found a mutable host allowlist, an HTML host 400, and stale docs. This row closes all 9 findings of entry 0000048 under ADR-0038, test-first. It also adds an isolation test and a bad-name check, so ASP.NET Core proves all three guard kinds.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Checked start-up | As a maintainer, I see start-up fail on a bad retirement or a misnamed version namespace, so that no request meets a broken app | must-have | 1 |
| Host rule | As a maintainer, I see a foreign `Host` get a JSON 400 from a read-only allowlist, so that every prototype answers alike | must-have | 1 |
| Isolation and tests | As a maintainer, I rely on a test that proves each version uses no other, and on tests for each bind-check input | should-have | 1 |
| Hygiene | As a maintainer, I read current docs, `main`-only CI, and a pinned package source | should-have | 1 |

## Pulled-in backlog entry 0000048

| Finding | Severity | Decision |
|---------|----------|----------|
| NET-01 lazy retirement discovery | low | Fix: resolve the retirements in `AppSetup.Build`. A duplicate names both types |
| NET-02 mutable allowlist | low | Fix: an `IReadOnlyList<string>` and a copy for the host filter |
| NET-03 HTML host 400 | low | Fix: a JSON `HOST_NOT_ALLOWED` 400, as in FastAPI, NestJS, and Go |
| NET-04 empty id gets 404 | low | Accept and pin: list it as a quirk beside the unknown-version 404 |
| NET-05 stale README layout | low | Fix: list each file with its role |
| NET-06 stale test count | low | Fix: the measured count, in cases |
| NET-07 half-covered branches | low | Fix: tests for each input the entry lists |
| NET-08 `master` trigger | info | Fix: `main` only (ADR-0038) |
| NET-09 open package sources | info | Fix: a component `nuget.config` with `<clear/>` and source mapping |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| dotnet-aspnet-versions | microservice | existing | Serves the users API in v1 and v2 |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Seed users (in memory) | dotnet-aspnet-versions | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| client | dotnet-aspnet-versions | REST | `docs/interface-contract.md`, plus the JSON host 400 |

## Stack

| Concern | Decision |
|---------|----------|
| Language | C# on .NET 10 |
| Runtime | Kestrel |
| Framework | ASP.NET Core with Asp.Versioning |
| Frontend | none |
| Database | none |
| ORM | none |
| Testing | xUnit on Microsoft.Testing.Platform with coverlet |
| IaC | none |
| Cloud | none |
| Compute | local |

## Scenario Paths

1. Happy path: a loopback v1 request gets 200 with retirement headers and `nosniff`.
2. First-run path: start-up resolves the retirements and stops on a duplicate or a misnamed version namespace.
3. Error path: a foreign host gets a JSON 400 with `nosniff`.
4. Cross-session continuity: no state. Each fix commits with its test.
