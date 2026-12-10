---
title: "ADR 0027: Spring Boot retirement headers from a package bean and a version-aware filter"
summary: "A Spring Boot version package holds a VersionRetirement bean. One servlet filter adds the Deprecation and Sunset headers to each response whose path segment parses to that version."
status: "accepted"
component: "java-spring-versions"
version: "0.13.0"
---
# ADR-0027 - Spring Boot retirement headers from a package bean and a version-aware filter

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000015-java-spring-sunset
**Component:** java-spring-versions
**Decided by:** agent
**Date:** 2026-12-10T20:00:14Z

## Context

ADR-0021 sets the header values for every prototype. The Spring Boot app gives each controller the version that its `apiversions.versions.vN` package names (ADR-0015). Spring reads the version from path segment 1, and it also reads `/api/v1.0/` as version 1. The dispatcher writes its own 404 and 405 responses when no handler matches.

## Decision

- `apiversions.versions.Retirement` holds both times and formats both headers.
- A version package may hold one bean that implements `VersionRetirement`. The filter reads the bean's version from its package, as `VersionedHandlerMapping` does for controllers.
- `RetirementHeaderFilter` is a servlet filter that runs before the dispatcher. It matches `^/api/v([^/]*)/` on the decoded path. It parses the captured text with the app's `ApiVersionStrategy`. If that version retires, the filter sets both headers before the chain goes on.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Spring's `StandardApiVersionDeprecationHandler` | Ships with Spring Framework 7 and uses the same formats | Runs only after a handler matches, and keeps the dates in `WebConfig` | Misses 405 and unmapped v1 paths, and breaks the package convention |
| A path prefix match on `/api/v1/` | Mirrors ADR-0022 | Misses the `/api/v1.0/` alias that Spring serves | Misses a v1 path |
| A `HandlerInterceptor` | Spring MVC idiom | Runs only on a matched handler | Misses error responses |

## Affected Components

| Component | Impact |
|-----------|--------|
| java-spring-versions | Adds `Retirement`, `VersionRetirement`, the filter, and v1's `V1Retirement` |

## Consequences

**Positive:**
- Every response under a v1 path carries the headers, aliases and error responses included.

**Negative:**
- The filter parses the version segment of every `/api/` request.
- The app still serves v1 after the sunset time. No code enforces the sunset.

**Risks:**
- A parser that read `v10` as version 1 would leak the headers. The parser reads the whole segment, and a test checks `/api/v10/`.

## Related ADRs

- ADR-0015 - related-to
- ADR-0021 - related-to
