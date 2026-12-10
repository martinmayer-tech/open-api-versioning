# Architecture Overview

## System Summary

The repository holds prototypes that show parallel major API versions in one codebase. Seven prototypes exist, built on FastAPI, NestJS, Go, Laravel, ASP.NET Core, Spring Boot, and axum. Each serves the users contract in v1 and v2 and runs on a local host.

## Components

| Component | Type | Purpose | Status |
|-----------|------|---------|--------|
| python-fastapi-versions | microservice | Serves `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` | active |
| typescript-nestjs-versions | microservice | Serves `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` | active |
| go-versions | microservice | Serves `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` | active |
| php-laravel-versions | microservice | Serves `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` | active |
| dotnet-aspnet-versions | microservice | Serves `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` | active |
| java-spring-versions | microservice | Serves `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` | active |
| rust-axum-versions | microservice | Serves `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` | active |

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
    C6[API client] -->|HTTP| JA[Spring Boot app]
    JA -->|/api/v1| JV1[versions.v1]
    JA -->|/api/v2| JV2[versions.v2]
    JV1 -->|UserService| JS[SeedUserService]
    JV2 -->|UserService| JS
    C7[API client] -->|HTTP| RA[axum app]
    RA -->|/api/v1| RV1[versions/v1.rs]
    RA -->|/api/v2| RV2[versions/v2.rs]
    RV1 -->|AppState| RS[SeedUserService]
    RV2 -->|AppState| RS
```

## Data Ownership

| Data Store | Owner | Consumers |
|------------|-------|-----------|
| In-memory user seed (2 users) | python-fastapi-versions | none |
| In-memory user seed (2 users) | typescript-nestjs-versions | none |
| In-memory user seed (2 users) | go-versions | none |
| In-memory user seed (2 users) | php-laravel-versions | none |
| In-memory user seed (2 users) | dotnet-aspnet-versions | none |
| In-memory user seed (2 users) | java-spring-versions | none |
| In-memory user seed (2 users) | rust-axum-versions | none |

## External Dependencies

| Dependency | Type | Components That Use It |
|-----------|------|----------------------|
| `fastapi`, `uvicorn` | PyPI | python-fastapi-versions |
| `@nestjs/*`, `rxjs` | npm | typescript-nestjs-versions |
| Go standard library | toolchain | go-versions |
| `laravel/framework` | Packagist | php-laravel-versions |
| `Asp.Versioning.Mvc` | NuGet | dotnet-aspnet-versions |
| `spring-boot-starter-webmvc` | Maven Central | java-spring-versions |
| `axum`, `tokio`, `serde`, `serde_json` | crates.io | rust-axum-versions |

## Key Architectural Decisions

- ADR-0002 and ADR-0003: `app.main` mounts each `app.api.vN` package by naming convention. The FastAPI component owns its own user seed.
- ADR-0004 and ADR-0005: No auth or rate limiting, so run prototypes locally. FastAPI tests use `httpx2`.
- ADR-0006 and ADR-0007: `AppModule.register()` imports each `src/versions/vN` module by folder convention. The NestJS component owns its own user seed.
- ADR-0008 and ADR-0009 (accepted): Each `internal/versions/vN` package registers a factory in `init()`. The Go component owns its own user seed.
- ADR-0010 and ADR-0011 (accepted): `VersionServiceProvider` loads each `app/Versions/VN/routes.php` under `api/vN`. The Laravel component owns its own user seed.
- ADR-0012: `VersionByNamespaceConvention` gives each `Api.Versions.VN` controller version N. The container injects one `IUserService`.
- ADR-0013 and ADR-0014: The ASP.NET Core component owns its own in-memory user seed. It targets .NET 10 LTS.
- ADR-0015: `VersionedHandlerMapping` gives each `apiversions.versions.vN` controller the prefix `/api/vN` and version N.
- ADR-0016 and ADR-0017: The Spring Boot component owns its own user seed. CI scans its dependencies with OSV-Scanner.
- ADR-0018: `build.rs` finds each `src/versions/vN.rs` file, and `app()` nests its router under `/api/vN`.
- ADR-0019 and ADR-0020: The axum component owns its own user seed. CI gates coverage and scans `Cargo.lock` with OSV-Scanner.
- ADR-0021 to ADR-0024 (ADR-0024 proposed): v1 declares retirement dates, sent as `Deprecation` and `Sunset` headers.
