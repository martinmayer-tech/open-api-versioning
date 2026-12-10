---
title: "ADR 0012: ASP.NET Core versions routed by namespace convention"
summary: "Asp.Versioning reads the version from the URL segment and gives each controller the version its namespace names. The built-in container injects one IUserService."
status: "accepted"
component: "dotnet-aspnet-versions"
version: "0.5.0"
---
# ADR-0012 - ASP.NET Core versions routed by namespace convention

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000005-dotnet-aspnet-versions
**Component:** dotnet-aspnet-versions
**Decided by:** agent
**Date:** 2026-12-10T13:37:09Z

## Context

The north star asks for parallel major versions joined by injection and convention. An ASP.NET Core controller names its version in an attribute, which means one edit per controller per version.

## Decision

- `AppSetup` adds `Asp.Versioning.Mvc` 10 with `UrlSegmentApiVersionReader` and `VersionByNamespaceConvention`.
- Each version controller lives in namespace `Api.Versions.VN` and declares the route template `api/v{version:apiVersion}/users`. The convention reads version N from the namespace.
- `AppSetup` registers `SeedUserService` for `IUserService` as a singleton. Each controller takes `IUserService` by constructor injection.
- Each controller passes its render step to the shared `UserResponder`, so a version file holds only its route and its shape.
- `UserId.TryParse` accepts 1 to 9 digits. Any other id returns a 400 `INVALID_ID` body. An unknown id returns a 404 `USER_NOT_FOUND` body.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| `[ApiVersion("N")]` attribute on each controller | Library default | The version lives in two places, the attribute and the folder | The namespace already names the version |
| A custom `IControllerModelConvention` that adds the `api/vN` prefix | No extra package | Rebuilds what the versioning library does | The roadmap row asks for API versioning |
| Minimal API route groups per version | Fewer files | A central `Program.cs` edit per version | Breaks the convention goal |
| `{id:int}` route constraint | No parse code | A bad id returns 404, not 400 | Differs from the shared contract |

## Affected Components

| Component | Impact |
|-----------|--------|
| dotnet-aspnet-versions | Defines its layout and routing |

## Consequences

**Positive:**
- A new version touches only its own folder.

**Negative:**
- The segment parser treats `v1.0`, `v01`, and `V1` as aliases of version 1. The prototype keeps the library behaviour.
- An unknown version returns 404 with an empty body, not the shared error body.

**Risks:**
- A controller in a namespace with no `VN` segment gets no version and no route. A test checks every controller under `Api.Versions`.

## Related ADRs

- ADR-0006 - related-to
- ADR-0010 - related-to
