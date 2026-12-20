---
title: "North Star Report"
summary: "What the agent built towards the north star, and what remains open."
---
# North Star Report

**Achieved:** 2026-12-20T22:36:31Z
**Earlier achieved:**

- 2026-12-10T18:10:21Z, before the backlog extension
- 2026-12-10T20:20:24Z, before the security extension
- 2026-12-11T03:57:07Z, before the comparison extension
- 2026-12-12T02:09:20Z, before the improvement extension

**North star:** `plan/north-star.md`

## Summary

The repo holds seven prototypes in seven languages. Each one serves `/api/v1/users/{id}` and `/api/v2/users/{id}` side by side from one codebase. Each version lives in its own files and joins the app by convention, and one shared service reaches every version by injection. Unit and API system tests prove each prototype in CI. Every prototype now marks v1 as retiring with `Deprecation` and `Sunset` headers on each v1 response, which resolves backlog 0000008. Rows 15 to 21 close the security backlog under the ADR-0029 baseline. Each prototype now sends `nosniff`, caps the echoed id or rejects it, and pins its CI toolchain. Each binds loopback only. NestJS fixes `127.0.0.1` in code, and the others refuse any other address. Row 22 ranks the seven by six measures taken from the code, and CI keeps the ranking current. Row 23 reviewed eight components and filed 77 findings in backlog entries 0000044 to 0000051. Rows 24 to 31 closed each finding as fixed or accepted under ADR-0038. 907 tests pass across the seven prototypes, and the metrics tool has 157. After the re-cited evidence, FastAPI and ASP.NET Core share first place with a rank sum of 9. `docs/version-separation-comparison.md` recommends FastAPI on a dynamic stack and ASP.NET Core on a compiled stack.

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
| 8 | 0000010-python-fastapi-sunset | Python FastAPI sunset headers | [#10](https://github.com/martinmayer-tech/open-api-versioning/pull/10) | 0.8.0 |
| 9 | 0000011-typescript-nestjs-sunset | TypeScript NestJS sunset headers | [#11](https://github.com/martinmayer-tech/open-api-versioning/pull/11) | 0.9.0 |
| 10 | 0000012-go-sunset | Go sunset headers | [#12](https://github.com/martinmayer-tech/open-api-versioning/pull/12) | 0.10.0 |
| 11 | 0000013-php-laravel-sunset | PHP Laravel sunset headers | [#13](https://github.com/martinmayer-tech/open-api-versioning/pull/13) | 0.11.0 |
| 12 | 0000014-dotnet-aspnet-sunset | ASP.NET Core sunset headers | [#14](https://github.com/martinmayer-tech/open-api-versioning/pull/14) | 0.12.0 |
| 13 | 0000015-java-spring-sunset | Java Spring Boot sunset headers | [#15](https://github.com/martinmayer-tech/open-api-versioning/pull/15) | 0.13.0 |
| 14 | 0000016-rust-axum-sunset | Rust axum sunset headers | [#16](https://github.com/martinmayer-tech/open-api-versioning/pull/16) | 0.14.0 |
| 15 | 0000024-python-fastapi-security | Python FastAPI security hardening | [#18](https://github.com/martinmayer-tech/open-api-versioning/pull/18) | 0.15.0 |
| 16 | 0000025-typescript-nestjs-security | TypeScript NestJS security hardening | [#19](https://github.com/martinmayer-tech/open-api-versioning/pull/19) | 0.16.0 |
| 17 | 0000026-go-security | Go security hardening | [#20](https://github.com/martinmayer-tech/open-api-versioning/pull/20) | 0.17.0 |
| 18 | 0000027-php-laravel-security | PHP Laravel security hardening | [#21](https://github.com/martinmayer-tech/open-api-versioning/pull/21) | 0.18.0 |
| 19 | 0000028-dotnet-aspnet-security | ASP.NET Core security hardening | [#22](https://github.com/martinmayer-tech/open-api-versioning/pull/22) | 0.19.0 |
| 20 | 0000029-java-spring-security | Java Spring Boot security hardening | [#23](https://github.com/martinmayer-tech/open-api-versioning/pull/23) | 0.20.0 |
| 21 | 0000030-rust-axum-security | Rust axum security hardening | [#24](https://github.com/martinmayer-tech/open-api-versioning/pull/24) | 0.21.0 |
| 22 | 0000031-version-separation-comparison | Version separation comparison | [#26](https://github.com/martinmayer-tech/open-api-versioning/pull/26) | 0.22.0 |
| 23 | 0000035-code-review-sweep | Code review sweep | [#28](https://github.com/martinmayer-tech/open-api-versioning/pull/28) | 0.23.0 |
| 24 | 0000039-php-laravel-improvement | PHP Laravel code improvement | [#29](https://github.com/martinmayer-tech/open-api-versioning/pull/29) | 0.24.0 |
| 25 | 0000036-python-fastapi-improvement | Python FastAPI code improvement | [#30](https://github.com/martinmayer-tech/open-api-versioning/pull/30) | 0.25.0 |
| 26 | 0000037-typescript-nestjs-improvement | TypeScript NestJS code improvement | [#31](https://github.com/martinmayer-tech/open-api-versioning/pull/31) | 0.26.0 |
| 27 | 0000038-go-improvement | Go code improvement | [#32](https://github.com/martinmayer-tech/open-api-versioning/pull/32) | 0.27.0 |
| 28 | 0000040-dotnet-aspnet-improvement | ASP.NET Core code improvement | [#33](https://github.com/martinmayer-tech/open-api-versioning/pull/33) | 0.28.0 |
| 29 | 0000041-java-spring-improvement | Java Spring Boot code improvement | [#34](https://github.com/martinmayer-tech/open-api-versioning/pull/34) | 0.29.0 |
| 30 | 0000042-rust-axum-improvement | Rust axum code improvement | [#35](https://github.com/martinmayer-tech/open-api-versioning/pull/35) | 0.30.0 |
| 31 | 0000043-metrics-tool-improvement | Metrics tool code improvement | [#36](https://github.com/martinmayer-tech/open-api-versioning/pull/36) | 0.31.0 |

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
| [ADR-0021](../docs/adr/0021-sunset-headers-split-and-contract.md) | Sunset headers split by prototype, with one shared header contract | agent |
| [ADR-0022](../docs/adr/0022-fastapi-retirement-middleware.md) | FastAPI retirement headers from a package value and one middleware | agent |
| [ADR-0023](../docs/adr/0023-nestjs-retirement-middleware.md) | NestJS retirement headers from a module export and one Express middleware | agent |
| [ADR-0024](../docs/adr/0024-go-retirement-wrapper.md) | Go retirement headers from an init() call and a handler wrapper | agent |
| [ADR-0025](../docs/adr/0025-laravel-retirement-middleware.md) | Laravel retirement headers from a version file and one global middleware | agent |
| [ADR-0026](../docs/adr/0026-aspnet-retirement-middleware.md) | ASP.NET Core retirement headers from a namespace class and a version-aware middleware | agent |
| [ADR-0027](../docs/adr/0027-spring-retirement-filter.md) | Spring Boot retirement headers from a package bean and a version-aware filter | agent |
| [ADR-0028](../docs/adr/0028-axum-retirement-constant.md) | axum retirement headers from a version constant and a router middleware | agent |
| [ADR-0029](../docs/adr/0029-security-findings-split-and-baseline.md) | Security split and baseline | agent |
| [ADR-0030](../docs/adr/0030-fastapi-security-findings.md) | FastAPI security findings | agent |
| [ADR-0031](../docs/adr/0031-nestjs-security-findings.md) | NestJS security findings | agent |
| [ADR-0032](../docs/adr/0032-go-security-findings.md) | Go security findings | agent |
| [ADR-0033](../docs/adr/0033-laravel-security-findings.md) | Laravel security findings | agent |
| [ADR-0034](../docs/adr/0034-aspnet-security-findings.md) | ASP.NET security findings | agent |
| [ADR-0035](../docs/adr/0035-spring-security-findings.md) | Spring security findings | agent |
| [ADR-0036](../docs/adr/0036-axum-security-findings.md) | axum security findings | agent |
| [ADR-0037](../docs/adr/0037-version-separation-measured-and-ranked.md) | Version separation measured and ranked | agent |
| [ADR-0038](../docs/adr/0038-code-improvement-baseline.md) | Code improvement by component, with one shared quality bar | agent |
| [ADR-0039](../docs/adr/0039-laravel-improvement-findings.md) | Laravel review findings closed | agent |
| [ADR-0040](../docs/adr/0040-fastapi-improvement-findings.md) | FastAPI review findings closed | agent |
| [ADR-0041](../docs/adr/0041-nestjs-improvement-findings.md) | NestJS review findings closed | agent |
| [ADR-0042](../docs/adr/0042-go-improvement-findings.md) | Go review findings closed | agent |
| [ADR-0043](../docs/adr/0043-aspnet-improvement-findings.md) | ASP.NET Core review findings closed | agent |
| [ADR-0044](../docs/adr/0044-spring-improvement-findings.md) | Spring Boot review findings closed | agent |
| [ADR-0045](../docs/adr/0045-axum-improvement-findings.md) | axum review findings closed | agent |
| [ADR-0046](../docs/adr/0046-metrics-tool-improvement-findings.md) | Metrics tool review findings closed | agent |

## Stops

| Feature id | Stop | Resolution |
|-----------|------|-----------|
| 0000026-go-security | `govulncheck` failed in CI after the archive, and `gate-write` and the auto-mode classifier blocked the fix | The human pushed the Go 1.27.4 pin, then approved a temporary design restore for the Go 1.27.5 pin |

## Open items

None. Rows 8 to 14 resolved backlog 0000008. Rows 15 to 21 resolved backlog entries 0000017 to 0000023. Rows 24 to 31 resolved backlog entries 0000044 to 0000051. The backlog holds no entry.
