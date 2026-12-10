# Decisions Index

## All decision records

| ADR | Title | Status |
|-----|-------|--------|
| [ADR-0001](adr/0001-roadmap-split.md) | Roadmap split by language | accepted |
| [ADR-0002](adr/0002-fastapi-version-discovery.md) | FastAPI version discovery by package convention | accepted |
| [ADR-0003](adr/0003-fastapi-user-seed-ownership.md) | In-memory user seed owned by the FastAPI prototype | accepted |
| [ADR-0004](adr/0004-prototype-no-auth.md) | No auth or rate limiting in local prototypes | accepted |
| [ADR-0005](adr/0005-httpx2-test-client.md) | httpx2 replaces httpx for tests | accepted |
| [ADR-0006](adr/0006-nestjs-version-module-loading.md) | NestJS version modules loaded by folder convention | accepted |
| [ADR-0007](adr/0007-nestjs-user-seed-ownership.md) | In-memory user seed owned by the NestJS prototype | accepted |
| [ADR-0008](adr/0008-go-version-self-registration.md) | Go version packages register themselves in init() | accepted |
| [ADR-0009](adr/0009-go-user-seed-ownership.md) | In-memory user seed owned by the Go prototype | accepted |
| [ADR-0010](adr/0010-laravel-version-route-loading.md) | Laravel version route files loaded by folder convention | accepted |
| [ADR-0011](adr/0011-laravel-user-seed-ownership.md) | In-memory user seed owned by the Laravel prototype | accepted |
| [ADR-0012](adr/0012-aspnet-namespace-versioning.md) | ASP.NET Core versions routed by namespace convention | accepted |
| [ADR-0013](adr/0013-aspnet-user-seed-ownership.md) | In-memory user seed owned by the ASP.NET Core prototype | accepted |
| [ADR-0014](adr/0014-dotnet-10-lts-target.md) | .NET 10 LTS as the ASP.NET Core target | accepted |
| [ADR-0015](adr/0015-spring-package-versioning.md) | Spring Boot versions routed by package convention | accepted |
| [ADR-0016](adr/0016-spring-user-seed-ownership.md) | In-memory user seed owned by the Spring Boot prototype | accepted |
| [ADR-0017](adr/0017-osv-scanner-for-java.md) | OSV-Scanner as the Java dependency scan | accepted |
| [ADR-0018](adr/0018-axum-build-script-versioning.md) | Rust axum versions found by a build script | accepted |
| [ADR-0019](adr/0019-rust-user-seed-ownership.md) | In-memory user seed owned by the Rust axum prototype | accepted |
| [ADR-0020](adr/0020-rust-toolchain-and-checks.md) | Rust toolchain and CI checks for the axum prototype | accepted |
| [ADR-0021](adr/0021-sunset-headers-split-and-contract.md) | Sunset headers split by prototype, with one shared header contract | proposed |
| [ADR-0022](adr/0022-fastapi-retirement-middleware.md) | FastAPI retirement headers from a package value and one middleware | proposed |

## Status key

| Status | Meaning |
|--------|---------|
| accepted | The decision stands |
| proposed | The decision awaits acceptance at ship |
| superseded | A later ADR replaces it |
