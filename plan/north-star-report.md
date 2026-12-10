---
title: "North Star Report"
summary: "What the agent built towards the north star, and what remains open."
---
# North Star Report

**Achieved:** 2026-12-10T18:10:21Z
**North star:** `plan/north-star.md`

## Summary

The repo holds seven prototypes in seven languages. Each one serves `/api/v1/users/{id}` and `/api/v2/users/{id}` side by side from one codebase. Each version lives in its own files and joins the app by convention, and one shared service reaches every version by injection. Unit and API system tests prove each prototype in CI.

## Shipped features

| Order | Feature id | Title | PR | Version |
|-------|-----------|-------|----|---------|
| 1 | 0000001-python-fastapi-versions | Python FastAPI prototype | [#1](https://github.com/martinmayer-tech/open-api-versioning/pull/1) | 0.1.0 |
| 2 | 0000002-typescript-nestjs-versions | TypeScript NestJS prototype | [#2](https://github.com/martinmayer-tech/open-api-versioning/pull/2) | 0.2.0 |
| 3 | 0000003-go-versions | Go prototype | [#4](https://github.com/martinmayer-tech/open-api-versioning/pull/4) | 0.3.0 |
| 4 | 0000004-php-laravel-versions | PHP Laravel prototype | [#5](https://github.com/martinmayer-tech/open-api-versioning/pull/5) | 0.4.0 |
| 5 | 0000005-dotnet-aspnet-versions | ASP.NET Core prototype | [#6](https://github.com/martinmayer-tech/open-api-versioning/pull/6) | 0.5.0 |
| 6 | 0000006-java-spring-versions | Java Spring Boot prototype | [#7](https://github.com/martinmayer-tech/open-api-versioning/pull/7) | 0.6.0 |
| 7 | 0000007-rust-axum-versions | Rust axum prototype | [#8](https://github.com/martinmayer-tech/open-api-versioning/pull/8) | 0.7.0 |

## Decisions

| ADR | Title | Decided by |
|-----|-------|-----------|
| [ADR-0001](../docs/adr/0001-roadmap-split.md) | Roadmap split by language | agent |
| [ADR-0002](../docs/adr/0002-fastapi-version-discovery.md) | FastAPI version discovery by package convention | agent |
| [ADR-0003](../docs/adr/0003-fastapi-user-seed-ownership.md) | In-memory user seed owned by the FastAPI prototype | agent |
| [ADR-0004](../docs/adr/0004-prototype-no-auth.md) | No auth or rate limiting in local prototypes | agent |
| [ADR-0005](../docs/adr/0005-httpx2-test-client.md) | httpx2 replaces httpx for tests | agent |
| [ADR-0006](../docs/adr/0006-nestjs-version-module-loading.md) | NestJS version modules loaded by folder convention | agent |
| [ADR-0007](../docs/adr/0007-nestjs-user-seed-ownership.md) | In-memory user seed owned by the NestJS prototype | agent |
| [ADR-0008](../docs/adr/0008-go-version-self-registration.md) | Go version packages register themselves in init() | agent |
| [ADR-0009](../docs/adr/0009-go-user-seed-ownership.md) | In-memory user seed owned by the Go prototype | agent |
| [ADR-0010](../docs/adr/0010-laravel-version-route-loading.md) | Laravel version route files loaded by folder convention | agent |
| [ADR-0011](../docs/adr/0011-laravel-user-seed-ownership.md) | In-memory user seed owned by the Laravel prototype | agent |
| [ADR-0012](../docs/adr/0012-aspnet-namespace-versioning.md) | ASP.NET Core versions routed by namespace convention | agent |
| [ADR-0013](../docs/adr/0013-aspnet-user-seed-ownership.md) | In-memory user seed owned by the ASP.NET Core prototype | agent |
| [ADR-0014](../docs/adr/0014-dotnet-10-lts-target.md) | .NET 10 LTS as the ASP.NET Core target | agent |
| [ADR-0015](../docs/adr/0015-spring-package-versioning.md) | Spring Boot versions routed by package convention | agent |
| [ADR-0016](../docs/adr/0016-spring-user-seed-ownership.md) | In-memory user seed owned by the Spring Boot prototype | agent |
| [ADR-0017](../docs/adr/0017-osv-scanner-for-java.md) | OSV-Scanner as the Java dependency scan | agent |
| [ADR-0018](../docs/adr/0018-axum-build-script-versioning.md) | Rust axum versions found by a build script | agent |
| [ADR-0019](../docs/adr/0019-rust-user-seed-ownership.md) | In-memory user seed owned by the Rust axum prototype | agent |
| [ADR-0020](../docs/adr/0020-rust-toolchain-and-checks.md) | Rust toolchain and CI checks for the axum prototype | agent |

## Stops

None. No build log holds a `Blocked:` line.

## Open items

- 0000008: version sunset headers. No prototype sends `Deprecation` or `Sunset` headers yet.
