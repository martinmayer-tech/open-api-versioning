---
title: "Discovery - 0000006-java-spring-versions"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000006-java-spring-versions

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ sits beside plan/_archive/0000005-dotnet-aspnet-versions-2026-12-10` |
| Git pre-flight | `claude/zealous-feynman-l3fomx starts at origin/main (PR #6) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.5.0`
- Prior features: `0000005-dotnet-aspnet-versions` (2026-12-10) shipped the last row.
- Constraining ADRs: ADR-0001 (one feature per language, shared users contract), ADR-0004 (no auth or rate limiting in local prototypes).
- Component map: `python-fastapi-versions`, `typescript-nestjs-versions`, `go-versions`, `php-laravel-versions`, and `dotnet-aspnet-versions`. Each owns its own in-memory seed.
- Java toolchain: the host had JDK 21. P0 installed `openjdk-25-jdk-headless` (25.0.5.1), the current LTS release, from the package mirror. Maven Central is reachable.
- Latest stable on Maven Central: Spring Boot 4.2.0 with Spring Framework 7.1.0, JUnit Jupiter 6.1.3, JaCoCo 0.8.16, Maven 3.10.2, and the Maven Wrapper plugin 3.3.4.
- Spring Framework 7 has API versioning built in. `spring.mvc.apiversion.use.path-segment=1` reads the version from the second path segment.
- Spike: a `RequestMappingHandlerMapping` subclass read `vN` from each controller's package `...versions.vN`. It prefixed `/api/v{version}` and set version N. `/api/v1` and `/api/v2` served their controllers.
- Spike: the handler mapping must also register each version as supported, or every request returns 400.
- Spike: an unknown version such as `/api/v3` returns 400 `InvalidApiVersionException`. The shared contract needs 404, so the app must map it.
- Spike: `v1.0` and `v01` serve version 1. `V1` returns 404, because the path template holds a lower-case `v`.
- Spike: two controllers named `UsersController` clash as Spring beans. Fully qualified bean names fix it.
- Spring 7 can also send `Deprecation` and `Sunset` headers for a deprecated version. Backlog 0000008 holds that work, and this row does not need it.
- Open backlog: 0000008 (sunset headers). It stays open for a later row.
- Baseline: 140 tests passed, 0 failed, in a clean clone.
