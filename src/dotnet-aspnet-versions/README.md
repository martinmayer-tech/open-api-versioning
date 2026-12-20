# dotnet-aspnet-versions

An ASP.NET Core 10 prototype that serves two major API versions of one users contract side by side. Each version lives in its own folder and namespace. A namespace convention gives each controller its version.

> **Warning:** The prototype has no auth and no rate limiting. Run it on a local host only. Do not expose it to a public network (ADR-0004).

## Layout

```text
Api/
  AppSetup.cs                  registers IUserService, the versioning convention, and the retirement headers, then checks each version at start
  LoopbackHostRule.cs          answers a foreign Host with the JSON 400
  LoopbackUrls.cs              the host allowlist and the loopback-only start check
  SecurityHeaders.cs           nosniff on every response, ahead of the host rule
  Program.cs                   entry point
  Users/                       User, IUserService, SeedUserService, UserId, UserResponder, ErrorBody
  Versions/
    Retirement.cs              deprecation and sunset times
    IVersionRetirement.cs      marks a version namespace as retiring
    RetiringVersions.cs        finds each retiring version at start
    RetirementHeaders.cs       middleware for the retirement headers
    V1/                        UsersController, UserV1, and VersionRetirement for /api/v1
    V2/                        UsersController and UserV2 for /api/v2
  Api.csproj
Api.Tests/
  Users/                       id parser, seed, error bodies, container
  Versions/                    per-version contract
  Fixtures/                    the V3 probe and planted start-up types
  System/                      live server and start check tests
  ConventionTests.cs           version per controller, one container swap
  EmptyIdTests.cs              the empty-id 404
  HardeningTests.cs            nosniff, no Server header, the echo cap
  HostRuleTests.cs             the JSON host 400 and the allowlist
  IsolationTests.cs            no version namespace names another
  LoopbackUrlsTests.cs         the server address rule
  StartupCheckTests.cs         start-up stops on a bad retirement or name
  WorkflowTests.cs             the CI pins and the NuGet source
  Api.Tests.csproj             test runner and coverage gate
docs/                          component docs and openapi-spec.yaml
Directory.Build.props          net10.0 and the build rules for both projects
DotnetAspnetVersions.slnx
global.json                    SDK line and Microsoft.Testing.Platform
nuget.config                   one package source, nuget.org
```

## How versioning works

`AppSetup` adds `Asp.Versioning.Mvc` with `UrlSegmentApiVersionReader` and `VersionByNamespaceConvention`. Each controller declares the route template `api/v{version:apiVersion}/users`. The convention reads the version from the `VN` segment of the controller namespace. `AppSetup` registers `SeedUserService` for `IUserService` as a singleton. Each controller takes `IUserService` by constructor injection. A test can swap it with `ConfigureTestServices`.

The version parser also reads `v1.0`, `v01`, and `V1` as version 1 (ADR-0012).

## How version retirement works

To retire a version, add a class that implements `IVersionRetirement` to its `Api.Versions.VN` namespace. Its `Retirement` property holds the deprecation and sunset times. `RetiringVersions` finds each such class in the application parts by its namespace. The `RetirementHeaders` middleware parses the version segment of each `/api/` path. For a retiring version, the middleware sets `Deprecation` and `Sunset` before the endpoint runs. Error responses keep them. The app keeps serving the version after the sunset. `Api/Versions/V1/VersionRetirement.cs` declares v1's dates (ADR-0021, ADR-0026). Start-up stops on two retirements for one version, and on a version namespace such as `V01` (ADR-0043).

## Install

```bash
dotnet restore
```

Set `DOTNET_CLI_TELEMETRY_OPTOUT=1` and `TESTINGPLATFORM_TELEMETRY_OPTOUT=1` to stop the telemetry calls.

## Run

```bash
dotnet run --project Api
```

To read a user, call `/api/v1/users/1` on the address that Kestrel prints.

The app exits with status 2 on an address that is not loopback, such as `--urls http://0.0.0.0:5055`. It also answers 400 to a `Host` other than `localhost`, `127.0.0.1`, or `[::1]`. Run it on the newest .NET 10 servicing runtime, which `dotnet --list-runtimes` shows.

## Test

```bash
dotnet test
```

`global.json` selects Microsoft.Testing.Platform. `coverlet.MTP` fails the run below 90% line coverage of the `Api` assembly.

## Add a version

1. Create the folder `Api/Versions/VN/`.
2. Add a controller in the namespace `Api.Versions.VN` with the route template `api/v{version:apiVersion}/users`.

No other file changes. The convention gives the controller version N on the next start.

See `docs/purpose.md` and `docs/interface-contract.md` for the contract.
