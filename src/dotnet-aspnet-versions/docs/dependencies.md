# Dependencies - dotnet-aspnet-versions

## Component dependencies

None. The component calls no other component and no component calls it.

## Runtime libraries

- `Asp.Versioning.Mvc` 10.2.1. It supplies the URL segment reader and `VersionByNamespaceConvention` (ADR-0012).
- The ASP.NET Core 10 shared framework, through `Microsoft.NET.Sdk.Web`. It supplies Kestrel, routing, and the container.

## Development libraries

- `xunit.v3` 4.0.4. It runs the tests on Microsoft.Testing.Platform.
- `Microsoft.AspNetCore.Mvc.Testing` 10.0.16. It hosts the app in memory for the API tests. The 11.0 line needs `net11.0` (ADR-0014).
- `coverlet.MTP` 10.1.1. It measures line coverage and fails the run below 90%.

## Notes

Both projects target `net10.0`, the long-term .NET release. See ADR-0014 and `ravintio-overrides/library-standards/csharp/quirks.md`. `global.json` pins the 10.0 SDK line. Lock files pin every package, and CI restores in locked mode. `dotnet list package --vulnerable --include-transitive` runs in CI. CI installs the newest patch of SDK band `10.0.4xx` and lists the runtimes (ADR-0034).
