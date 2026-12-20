# Changelog (0000040-dotnet-aspnet-improvement, 20 Dec 2026)

**Feature:** ASP.NET Core code improvement
**Version:** 0.28.0
**PR:** [#33](https://github.com/martinmayer-tech/open-api-versioning/pull/33). The north-star skill sets the link in its post-merge commit

## What changed

- Start-up resolves each retirement once and stops on a duplicate or broken one. The message names both types.
- Start-up stops on a controller namespace such as `Api.Versions.V01`, bare `Api.Versions`, or `Api.Other.V3`.
- `Api/LoopbackHostRule.cs` answers a foreign or empty `Host` with the JSON `HOST_NOT_ALLOWED` 400 and `nosniff`.
  - The framework host filter stays behind it and sends no HTML page.
  - The allowlist is read-only, and the filter gets a copy.
- `Api.Tests/IsolationTests.cs` fails if one version namespace names another in a signature or a source file.
- The convention test drops its fixed count of two actions.
- A component `nuget.config` clears machine sources. The workflow triggers on `main` only.
- The README layout and the test count match the code. The empty-id 404 is a listed quirk.

## Why

The code review sweep filed nine findings for ASP.NET Core, all low or info. ADR-0038 requires each to end fixed or accepted. The comparison listed no ASP.NET Core isolation or bad-name guard.

## Deviations

- The ASP.NET Core wiring figure rises from 88 to 104 lines and stays provisional until row 31 re-cites the ranges.
- The P3 security review found two low gaps, and a P3 rework fixed them.
- `dotnet test --artifacts-path` does not isolate an MTP project, so the parallel units used build properties instead.

## Validation results

- All suites pass. A clean clone of HEAD passes ASP.NET Core with 166 tests at 100% lines and branches.
- 6 of 9 acceptance criteria verified on the built app or by a run. Three rest on test runs with planted types or files.
- Security review: 2 fixed, 7 accepted. None open above low. No vulnerable package.

## Skipped phases

None.
