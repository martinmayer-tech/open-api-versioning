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
| version-separation-metrics | component-pack | Ranks the seven prototypes by how they separate versions (ADR-0037) | active |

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
| `evidence.json` | version-separation-metrics | none |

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
| Node.js built-ins | runtime | version-separation-metrics |

## Key Architectural Decisions

Each component owns its own user seed. `docs/decisions-index.md` lists every ADR.

- ADR-0002: `app.main` mounts each `app.api.vN` package by naming convention.
- ADR-0004 and ADR-0005: No auth or rate limiting, so run prototypes locally. FastAPI tests use `httpx2`.
- ADR-0006: `AppModule.register()` imports each `src/versions/vN` module by folder convention.
- ADR-0008: Each Go `internal/versions/vN` package registers a factory in `init()`.
- ADR-0010: `VersionServiceProvider` loads each `app/Versions/VN/routes.php` under `api/vN`.
- ADR-0012 and ADR-0014: `VersionByNamespaceConvention` gives each `Api.Versions.VN` controller version N, on .NET 10 LTS.
- ADR-0015 and ADR-0017: `VersionedHandlerMapping` maps each `apiversions.versions.vN` controller to `/api/vN`. CI runs OSV-Scanner.
- ADR-0018 and ADR-0020: `build.rs` finds each `src/versions/vN.rs` file. CI scans `Cargo.lock`.
- ADR-0021 to ADR-0028: v1 sends its retirement dates as `Deprecation` and `Sunset` headers.
- ADR-0029 to ADR-0036: all seven prototypes close their security findings under one baseline. Each sends `nosniff`. All but NestJS start only on loopback (ADR-0036). FastAPI hashes its locks, and NestJS turns off install scripts.
- ADR-0037: `version-separation-metrics` ranks the seven by six static measures, and CI checks the comparison document.
- ADR-0038: rows 24 to 31 close each review finding under a 90% coverage gate. ADR-0039 closes row 27. See `docs/code-quality-baseline.md`.
