# Changelog (0000005-dotnet-aspnet-versions, 10 Dec 2026)

**Feature:** ASP.NET Core versions prototype
**Version:** 0.5.0
**PR:** [#6](https://github.com/martinmayer-tech/open-api-versioning/pull/6). The north-star skill sets the link in its post-merge commit

## What changed

- New component `src/dotnet-aspnet-versions/`: one ASP.NET Core 10 app that serves `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` side by side.
- `Asp.Versioning.Mvc` reads the version from the URL segment. `VersionByNamespaceConvention` gives each controller in `Api.Versions.VN` version N. A new version needs only its own folder.
- `AppSetup` registers `SeedUserService` for `IUserService` as a singleton. Each version controller receives it by constructor injection.
- Unit, API, convention, and live Kestrel tests. A GitHub Actions job runs the format check, the tests with a 90% line coverage gate, and the vulnerable package scan.
- ADRs 0012, 0013, and 0014. Living docs now list five components.

## Why

The north star asks for prototypes in several languages that run major API versions in parallel by injection and convention. This prototype brings the shared users contract to ASP.NET Core.

## Deviations

- The component targets .NET 10 LTS, not .NET 11. The build host cannot install a .NET 11 SDK. `ravintio-overrides/library-standards/csharp/quirks.md` records the constraint.
- Tests run on Microsoft.Testing.Platform with `coverlet.MTP`, because xunit.v3 4 refuses VSTest on the .NET 10 SDK.
- P3 anchored the id pattern with `\z` after the security review.

## Validation results

- 140 tests pass across five components in a clean clone. ASP.NET Core line coverage of `Api` is 100%.
- Live HTTP checks verified 8 of 9 acceptance criteria, including a temporary `V3` controller. The container swap criterion has only a test observation.
- Security review: no critical or high finding. Two medium findings stay open for a local prototype.
- The vulnerable package scan finds no vulnerable package.

## Skipped phases

None.
