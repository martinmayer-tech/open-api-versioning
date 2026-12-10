# Architecture Overview

## System Summary

The repository holds prototypes that show parallel major API versions in one codebase. Five prototypes exist: a FastAPI app, a NestJS app, a Go binary, a Laravel app, and an ASP.NET Core app. Each serves the users contract in v1 and v2 and runs on a local host.

## Components

| Component | Type | Purpose | Status |
|-----------|------|---------|--------|
| python-fastapi-versions | microservice | Serves `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` | active |
| typescript-nestjs-versions | microservice | Serves `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` | active |
| go-versions | microservice | Serves `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` | active |
| php-laravel-versions | microservice | Serves `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` | active |
| dotnet-aspnet-versions | microservice | Serves `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` | active |

## Communication Patterns

```mermaid
flowchart LR
    C[API client] -->|HTTP| M[app.main]
    M -->|/api/v1| V1[app.api.v1]
    M -->|/api/v2| V2[app.api.v2]
    V1 -->|Depends| S[UserService]
    V2 -->|Depends| S
    C2[API client] -->|HTTP| N[AppModule]
    N -->|/api/v1| NV1[v1 VersionModule]
    N -->|/api/v2| NV2[v2 VersionModule]
    NV1 -->|constructor| NS[UserService]
    NV2 -->|constructor| NS
    C3[API client] -->|HTTP| GA[app.New]
    GA -->|/api/v1| GV1[versions/v1]
    GA -->|/api/v2| GV2[versions/v2]
    GV1 -->|users.Service| GS[SeedStore]
    GV2 -->|users.Service| GS
    C4[API client] -->|HTTP| PA[Laravel app]
    PA -->|/api/v1| PV1[Versions/V1]
    PA -->|/api/v2| PV2[Versions/V2]
    PV1 -->|UserService| PS[SeedUserService]
    PV2 -->|UserService| PS
    C5[API client] -->|HTTP| DA[ASP.NET Core app]
    DA -->|/api/v1| DV1[Versions.V1]
    DA -->|/api/v2| DV2[Versions.V2]
    DV1 -->|IUserService| DS[SeedUserService]
    DV2 -->|IUserService| DS
```

## Data Ownership

| Data Store | Owner | Consumers |
|------------|-------|-----------|
| In-memory user seed (2 users) | python-fastapi-versions | none |
| In-memory user seed (2 users) | typescript-nestjs-versions | none |
| In-memory user seed (2 users) | go-versions | none |
| In-memory user seed (2 users) | php-laravel-versions | none |
| In-memory user seed (2 users) | dotnet-aspnet-versions | none |

## External Dependencies

| Dependency | Type | Components That Use It |
|-----------|------|----------------------|
| `fastapi`, `uvicorn` | PyPI | python-fastapi-versions |
| `@nestjs/*`, `rxjs` | npm | typescript-nestjs-versions |
| Go standard library | toolchain | go-versions |
| `laravel/framework` | Packagist | php-laravel-versions |
| `Asp.Versioning.Mvc` | NuGet | dotnet-aspnet-versions |

## Key Architectural Decisions

- ADR-0002: `app.main` mounts each `app.api.vN` package by naming convention. A `Depends` provider injects one shared `UserService`.
- ADR-0003: The component owns its in-memory user seed.
- ADR-0004: The prototypes have no auth or rate limiting. Run them on a local host only.
- ADR-0005: Tests use `httpx2` in place of `httpx`.
- ADR-0006: `AppModule.register()` imports each `src/versions/vN` module by folder convention. `UsersCoreModule` exports one shared `UserService`.
- ADR-0007: The NestJS component owns its own in-memory user seed.
- ADR-0008 (accepted): Each `internal/versions/vN` package registers a factory in `init()`. `go generate` writes the blank imports.
- ADR-0009 (accepted): The Go component owns its own in-memory user seed.
- ADR-0010 (accepted): `VersionServiceProvider` loads each `app/Versions/VN/routes.php` under `api/vN`. The container binds one `UserService`.
- ADR-0011 (accepted): The Laravel component owns its own in-memory user seed.
- ADR-0012 (proposed): `VersionByNamespaceConvention` gives each `Api.Versions.VN` controller version N. The container injects one `IUserService`.
- ADR-0013 and ADR-0014 (proposed): The ASP.NET Core component owns its own in-memory user seed and targets .NET 10 LTS.
