---
title: "ADR 0015: Spring Boot versions routed by package convention"
summary: "A handler mapping reads vN from each controller package, prefixes the path, and sets the Spring Framework 7 API version. Spring injects one UserService bean."
status: "proposed"
component: "java-spring-versions"
version: "0.6.0"
---
# ADR-0015 - Spring Boot versions routed by package convention

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000006-java-spring-versions
**Component:** java-spring-versions
**Decided by:** agent
**Date:** 2026-12-10T13:59:37Z

## Context

The north star asks for parallel major versions joined by injection and convention. Spring Framework 7 reads an API version from the request, but each mapping names its version in an annotation attribute.

## Decision

- Stack: Java 25, Spring Boot 4.2, and Maven 3.10 through the Maven Wrapper.
- `application.properties` sets `spring.mvc.apiversion.use.path-segment=1`, so Spring reads the version from `/api/vN`.
- `VersionedHandlerMapping` extends `RequestMappingHandlerMapping`. For a controller in package `apiversions.versions.vN`, it prefixes `/api/v{version}` and sets version N.
- It also registers N on `DefaultApiVersionStrategy`. Without that step, Spring rejects every request as an unsupported version.
- An exception handler maps `InvalidApiVersionException` to 404, as the shared contract asks.
- The app uses fully qualified bean names, so two classes named `UsersController` can live in two packages.
- Spring creates one `SeedUserService` bean for `UserService`. Each controller takes it by constructor injection.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| `@GetMapping(version = "N")` on each method | Spring default | The version lives in two places, the annotation and the package | The package already names the version |
| One `@RequestMapping("/api/vN")` per controller | No Spring internals | Ignores Spring API versioning, which the roadmap row names | Breaks the row's intent |
| Gradle with the Kotlin DSL | The Java library list prefers it | A second build tool beside the Maven conventions of Spring Initializr | The list marks Maven acceptable, and the Maven Wrapper pins its distribution by SHA-256 |
| Spring's default 400 for an unknown version | No handler | Differs from the shared contract | Every other prototype returns 404 |

## Affected Components

| Component | Impact |
|-----------|--------|
| java-spring-versions | Defines its layout and routing |

## Consequences

**Positive:**
- A new version touches only its own package.

**Negative:**
- The handler mapping overrides a protected Spring method. A Spring minor release may change it.
- Spring parses `v1.0` and `v01` as version 1. The prototype keeps the framework behaviour.

**Risks:**
- A controller outside a `versions.vN` package gets no prefix and no version. `ConventionTest` checks every controller under `apiversions.versions`.

## Related ADRs

- ADR-0012 - related-to
