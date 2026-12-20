---
title: "Roadmap"
north-star: "plan/north-star.md"
---
# Roadmap

> The agent writes this file from `plan/north-star.md` and keeps it current. The human may read it, reorder rows, or drop rows at any time. The agent reads it again before each feature pick.

## Features

Status takes `planned`, `active`, `shipped`, or `dropped`. The agent picks the first `planned` row in order.

Every prototype serves the same minimal contract: `GET /v1/users/{id}` and `GET /v2/users/{id}`. One shared domain service backs both versions. Each version lives in its own module and joins the app by convention, not by edits to a central file.

| Order | Feature id | Title | Outcome towards the north star | Status | PR |
|-------|-----------|-------|-------------------------------|--------|----|
| 1 | 0000001-python-fastapi-versions | Python FastAPI prototype | Walking skeleton: version packages auto-discovered, service injected with `Depends`, unit and API tests, CI job | shipped | [#1](https://github.com/martinmayer-tech/open-api-versioning/pull/1) |
| 2 | 0000002-typescript-nestjs-versions | TypeScript NestJS prototype | Version controllers in separate modules, routed by NestJS URI versioning, service injected by the Nest container | shipped | [#2](https://github.com/martinmayer-tech/open-api-versioning/pull/2) |
| 3 | 0000003-go-versions | Go prototype | Version packages self-register through `init()`, service injected through an interface | shipped | [#4](https://github.com/martinmayer-tech/open-api-versioning/pull/4) |
| 4 | 0000004-php-laravel-versions | PHP Laravel prototype | Version route files and controllers loaded by folder convention, service bound in the Laravel container | shipped | [#5](https://github.com/martinmayer-tech/open-api-versioning/pull/5) |
| 5 | 0000005-dotnet-aspnet-versions | ASP.NET Core prototype | Version controllers in separate namespaces, routed by API versioning, service injected by the built-in container | shipped | [#6](https://github.com/martinmayer-tech/open-api-versioning/pull/6) |
| 6 | 0000006-java-spring-versions | Java Spring Boot prototype | Version controllers in separate packages, routed by the framework's version support, service injected by Spring | shipped | [#7](https://github.com/martinmayer-tech/open-api-versioning/pull/7) |
| 7 | 0000007-rust-axum-versions | Rust axum prototype | Version modules implement a shared trait and merge into one router, service injected as state | shipped | [#8](https://github.com/martinmayer-tech/open-api-versioning/pull/8) |
| 8 | 0000010-python-fastapi-sunset | Python FastAPI sunset headers | The v1 module declares its deprecation and sunset dates, and the app adds `Deprecation` and `Sunset` to each v1 response (backlog 0000008) | shipped | [#10](https://github.com/martinmayer-tech/open-api-versioning/pull/10) |
| 9 | 0000011-typescript-nestjs-sunset | TypeScript NestJS sunset headers | The v1 module declares its deprecation and sunset dates, and the app adds `Deprecation` and `Sunset` to each v1 response (backlog 0000008) | shipped | [#11](https://github.com/martinmayer-tech/open-api-versioning/pull/11) |
| 10 | 0000012-go-sunset | Go sunset headers | The v1 module declares its deprecation and sunset dates, and the app adds `Deprecation` and `Sunset` to each v1 response (backlog 0000008) | shipped | [#12](https://github.com/martinmayer-tech/open-api-versioning/pull/12) |
| 11 | 0000013-php-laravel-sunset | PHP Laravel sunset headers | The v1 module declares its deprecation and sunset dates, and the app adds `Deprecation` and `Sunset` to each v1 response (backlog 0000008) | shipped | [#13](https://github.com/martinmayer-tech/open-api-versioning/pull/13) |
| 12 | 0000014-dotnet-aspnet-sunset | ASP.NET Core sunset headers | The v1 module declares its deprecation and sunset dates, and the app adds `Deprecation` and `Sunset` to each v1 response (backlog 0000008) | shipped | [#14](https://github.com/martinmayer-tech/open-api-versioning/pull/14) |
| 13 | 0000015-java-spring-sunset | Java Spring Boot sunset headers | The v1 module declares its deprecation and sunset dates, and the app adds `Deprecation` and `Sunset` to each v1 response (backlog 0000008) | shipped | [#15](https://github.com/martinmayer-tech/open-api-versioning/pull/15) |
| 14 | 0000016-rust-axum-sunset | Rust axum sunset headers | The v1 module declares its deprecation and sunset dates, and the app adds `Deprecation` and `Sunset` to each v1 response (backlog 0000008) | shipped | [#16](https://github.com/martinmayer-tech/open-api-versioning/pull/16) |
| 15 | 0000024-python-fastapi-security | Python FastAPI security hardening | Each open finding from the prototype's security review ends fixed or accepted in an ADR, under the ADR-0029 baseline (backlog 0000017) | shipped | [#18](https://github.com/martinmayer-tech/open-api-versioning/pull/18) |
| 16 | 0000025-typescript-nestjs-security | TypeScript NestJS security hardening | Each open finding from the prototype's security review ends fixed or accepted in an ADR, under the ADR-0029 baseline (backlog 0000018) | shipped | [#19](https://github.com/martinmayer-tech/open-api-versioning/pull/19) |
| 17 | 0000026-go-security | Go security hardening | Each open finding from the prototype's security review ends fixed or accepted in an ADR, under the ADR-0029 baseline (backlog 0000019) | shipped | [#20](https://github.com/martinmayer-tech/open-api-versioning/pull/20) |
| 18 | 0000027-php-laravel-security | PHP Laravel security hardening | Each open finding from the prototype's security review ends fixed or accepted in an ADR, under the ADR-0029 baseline (backlog 0000020) | shipped | [#21](https://github.com/martinmayer-tech/open-api-versioning/pull/21) |
| 19 | 0000028-dotnet-aspnet-security | ASP.NET Core security hardening | Each open finding from the prototype's security review ends fixed or accepted in an ADR, under the ADR-0029 baseline (backlog 0000021) | shipped | [#22](https://github.com/martinmayer-tech/open-api-versioning/pull/22) |
| 20 | 0000029-java-spring-security | Java Spring Boot security hardening | Each open finding from the prototype's security review ends fixed or accepted in an ADR, under the ADR-0029 baseline (backlog 0000022) | shipped | [#23](https://github.com/martinmayer-tech/open-api-versioning/pull/23) |
| 21 | 0000030-rust-axum-security | Rust axum security hardening | Each open finding from the prototype's security review ends fixed or accepted in an ADR, under the ADR-0029 baseline (backlog 0000023) | shipped | [#24](https://github.com/martinmayer-tech/open-api-versioning/pull/24) |
| 22 | 0000031-version-separation-comparison | Version separation comparison | A ranked, evidence-based comparison of how the seven prototypes separate versions, with a recommendation for the easiest to maintain and govern | shipped | [#26](https://github.com/martinmayer-tech/open-api-versioning/pull/26) |
| 23 | 0000035-code-review-sweep | Code review sweep | Eight parallel reviews of engineering quality, unit coverage, and security file one backlog entry per component, under a shared improvement baseline ADR | shipped | [#28](https://github.com/martinmayer-tech/open-api-versioning/pull/28) |
| 27 | 0000039-php-laravel-improvement | PHP Laravel code improvement | Each finding in the Laravel backlog entry ends fixed or accepted in an ADR | shipped | [#29](https://github.com/martinmayer-tech/open-api-versioning/pull/29) |
| 24 | 0000036-python-fastapi-improvement | Python FastAPI code improvement | Each finding in the FastAPI backlog entry ends fixed or accepted in an ADR, the two comparison gaps included | shipped | [#30](https://github.com/martinmayer-tech/open-api-versioning/pull/30) |
| 25 | 0000037-typescript-nestjs-improvement | TypeScript NestJS code improvement | Each finding in the NestJS backlog entry ends fixed or accepted in an ADR | shipped | [#31](https://github.com/martinmayer-tech/open-api-versioning/pull/31) |
| 26 | 0000038-go-improvement | Go code improvement | Each finding in the Go backlog entry ends fixed or accepted in an ADR | shipped | [#32](https://github.com/martinmayer-tech/open-api-versioning/pull/32) |
| 28 | 0000040-dotnet-aspnet-improvement | ASP.NET Core code improvement | Each finding in the ASP.NET Core backlog entry ends fixed or accepted in an ADR | shipped | [#33](https://github.com/martinmayer-tech/open-api-versioning/pull/33) |
| 29 | 0000041-java-spring-improvement | Java Spring Boot code improvement | Each finding in the Spring Boot backlog entry ends fixed or accepted in an ADR | shipped | [#34](https://github.com/martinmayer-tech/open-api-versioning/pull/34) |
| 30 | 0000042-rust-axum-improvement | Rust axum code improvement | Each finding in the axum backlog entry ends fixed or accepted in an ADR | shipped | [#35](https://github.com/martinmayer-tech/open-api-versioning/pull/35) |
| 31 | 0000043-metrics-tool-improvement | Metrics tool code improvement | Each finding in the metrics tool backlog entry ends fixed or accepted in an ADR, and the comparison stays current | shipped | [#36](https://github.com/martinmayer-tech/open-api-versioning/pull/36) |

## Change log

One line per change to the table after the first commit: `{ISO-8601 time}: {change} ({reason})`.

- 2026-12-09T22:54:33Z: roadmap written from the north star.
- 2026-12-09T22:54:56Z: 0000001-python-fastapi-versions set to active (first planned row).
- 2026-12-09T22:55:12Z: replaced Fastify with NestJS, replaced Sinatra with Laravel, added ASP.NET Core as row 5 (the human named NestJS, Go, ASP.NET, and Laravel).
- 2026-12-10T04:33:56Z: 0000001-python-fastapi-versions set to shipped (PR 1 squashed into main).
- 2026-12-10T04:34:25Z: 0000002-typescript-nestjs-versions set to active (first planned row).
- 2026-12-10T12:46:18Z: 0000002-typescript-nestjs-versions set to shipped (PR 2 squashed into main).
- 2026-12-10T12:52:51Z: 0000003-go-versions set to active (first planned row).
- 2026-12-10T13:10:04Z: 0000003-go-versions set to shipped (PR 4 squashed into main).
- 2026-12-10T13:10:15Z: 0000004-php-laravel-versions set to active (first planned row).
- 2026-12-10T13:32:05Z: 0000004-php-laravel-versions set to shipped (PR 5 squashed into main).
- 2026-12-10T13:32:32Z: 0000005-dotnet-aspnet-versions set to active (first planned row).
- 2026-12-10T13:54:22Z: 0000005-dotnet-aspnet-versions set to shipped (PR 6 squashed into main).
- 2026-12-10T13:54:45Z: 0000006-java-spring-versions set to active (first planned row).
- 2026-12-10T14:18:55Z: 0000006-java-spring-versions set to shipped (PR 7 squashed into main).
- 2026-12-10T14:19:03Z: 0000007-rust-axum-versions set to active (first planned row).
- 2026-12-10T18:09:56Z: 0000007-rust-axum-versions set to shipped (PR 8 squashed into main).
- 2026-12-10T18:53:06Z: added rows 8 to 14, one per prototype, for backlog 0000008 (the human asked for every backlog item).
- 2026-12-10T18:53:29Z: 0000010-python-fastapi-sunset set to active (first planned row).
- 2026-12-10T19:04:29Z: 0000010-python-fastapi-sunset set to shipped (PR 10 squashed into main).
- 2026-12-10T19:04:32Z: 0000011-typescript-nestjs-sunset set to active (first planned row).
- 2026-12-10T19:15:26Z: 0000011-typescript-nestjs-sunset set to shipped (PR 11 squashed into main).
- 2026-12-10T19:15:33Z: 0000012-go-sunset set to active (first planned row).
- 2026-12-10T19:26:17Z: 0000012-go-sunset set to shipped (PR 12 squashed into main).
- 2026-12-10T19:26:20Z: 0000013-php-laravel-sunset set to active (first planned row).
- 2026-12-10T19:44:43Z: 0000013-php-laravel-sunset set to shipped (PR 13 squashed into main).
- 2026-12-10T19:44:45Z: 0000014-dotnet-aspnet-sunset set to active (first planned row).
- 2026-12-10T19:57:23Z: 0000014-dotnet-aspnet-sunset set to shipped (PR 14 squashed into main).
- 2026-12-10T19:57:30Z: 0000015-java-spring-sunset set to active (first planned row).
- 2026-12-10T20:10:03Z: 0000015-java-spring-sunset set to shipped (PR 15 squashed into main).
- 2026-12-10T20:10:05Z: 0000016-rust-axum-sunset set to active (first planned row).
- 2026-12-10T20:19:50Z: 0000016-rust-axum-sunset set to shipped (PR 16 squashed into main).
- 2026-12-10T20:37:15Z: added rows 15 to 21, one per prototype, for backlog entries 0000017 to 0000023 (the human asked for the security backlog, ADR-0029).
- 2026-12-10T20:37:29Z: 0000024-python-fastapi-security set to active (first planned row).
- 2026-12-10T20:52:43Z: 0000024-python-fastapi-security set to shipped (PR 18 squashed into main).
- 2026-12-10T20:52:50Z: 0000025-typescript-nestjs-security set to active (first planned row).
- 2026-12-10T21:04:17Z: 0000025-typescript-nestjs-security set to shipped (PR 19 squashed into main).
- 2026-12-10T21:04:17Z: 0000026-go-security set to active (first planned row).
- 2026-12-11T02:59:47Z: 0000026-go-security set to shipped (PR 20 squashed into main).
- 2026-12-11T03:00:01Z: 0000027-php-laravel-security set to active (first planned row).
- 2026-12-11T03:19:52Z: 0000027-php-laravel-security set to shipped (PR 21 squashed into main).
- 2026-12-11T03:19:54Z: 0000028-dotnet-aspnet-security set to active (first planned row).
- 2026-12-11T03:30:04Z: 0000028-dotnet-aspnet-security set to shipped (PR 22 squashed into main).
- 2026-12-11T03:30:04Z: 0000029-java-spring-security set to active (first planned row).
- 2026-12-11T03:44:39Z: 0000029-java-spring-security set to shipped (PR 23 squashed into main).
- 2026-12-11T03:44:41Z: 0000030-rust-axum-security set to active (first planned row).
- 2026-12-11T03:56:37Z: 0000030-rust-axum-security set to shipped (PR 24 squashed into main).
- 2026-12-12T01:09:39Z: added row 22, 0000031-version-separation-comparison (the human set a new goal: compare the version separation approaches).
- 2026-12-12T01:37:04Z: 0000031-version-separation-comparison set to active (first planned row).
- 2026-12-12T02:09:05Z: 0000031-version-separation-comparison set to shipped (PR 26 squashed into main).
- 2026-12-20T19:00:05Z: added rows 23 to 31 (the human set a fourth goal: a code improvement exercise with unit coverage and security).
- 2026-12-20T19:00:54Z: 0000035-code-review-sweep set to active (first planned row).
- 2026-12-20T19:09:28Z: moved row 27 ahead of row 24 (its entry holds the only high finding, ADR-0038).
- 2026-12-20T19:17:49Z: 0000035-code-review-sweep set to shipped (PR 28 squashed into main).
- 2026-12-20T19:18:00Z: 0000039-php-laravel-improvement set to active (first planned row).
- 2026-12-20T19:39:30Z: 0000039-php-laravel-improvement set to shipped (PR 29 squashed into main).
- 2026-12-20T19:39:39Z: 0000036-python-fastapi-improvement set to active (first planned row).
- 2026-12-20T20:07:20Z: 0000036-python-fastapi-improvement set to shipped (PR 30 squashed into main).
- 2026-12-20T20:07:37Z: 0000037-typescript-nestjs-improvement set to active (first planned row).
- 2026-12-20T20:27:03Z: 0000037-typescript-nestjs-improvement set to shipped (PR 31 squashed into main).
- 2026-12-20T20:27:14Z: 0000038-go-improvement set to active (first planned row).
- 2026-12-20T20:45:54Z: 0000038-go-improvement set to shipped (PR 32 squashed into main).
- 2026-12-20T20:46:04Z: 0000040-dotnet-aspnet-improvement set to active (first planned row).
- 2026-12-20T21:11:07Z: 0000040-dotnet-aspnet-improvement set to shipped (PR 33 squashed into main).
- 2026-12-20T21:11:16Z: 0000041-java-spring-improvement set to active (first planned row).
- 2026-12-20T21:42:00Z: 0000041-java-spring-improvement set to shipped (PR 34 squashed into main).
- 2026-12-20T21:42:11Z: 0000042-rust-axum-improvement set to active (first planned row).
- 2026-12-20T22:11:51Z: 0000042-rust-axum-improvement set to shipped (PR 35 squashed into main).
- 2026-12-20T22:12:07Z: 0000043-metrics-tool-improvement set to active (first planned row).
- 2026-12-20T22:35:49Z: 0000043-metrics-tool-improvement set to shipped (PR 36 squashed into main).
