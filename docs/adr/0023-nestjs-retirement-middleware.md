---
title: "ADR 0023: NestJS retirement headers from a module export and one Express middleware"
summary: "A NestJS version module exports RETIREMENT, and one Express middleware adds the Deprecation and Sunset headers to that version's responses."
status: "proposed"
component: "typescript-nestjs-versions"
version: "0.9.0"
---
# ADR-0023 - NestJS retirement headers from a module export and one Express middleware

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000011-typescript-nestjs-sunset
**Component:** typescript-nestjs-versions
**Decided by:** agent
**Date:** 2026-12-10T19:07:53Z

## Context

ADR-0021 sets the header values for every prototype. The NestJS app loads each `vN/version.module` file by name (ADR-0006). Exception filters write the 404 and 400 replies, so an interceptor's response mapping never sees them. A route miss such as `POST /api/v1/users/1` never reaches an interceptor.

## Decision

- `src/versions/retirement.ts` holds a `Retirement` class that keeps both dates and formats both headers.
- A version module file may export `RETIREMENT`. `loadRetirements()` reads it from the same files that `loadVersionModules()` reads.
- `configureApp` registers one Express middleware before the routes. It sets the headers on each response under `/api/vN/` when that version declares `RETIREMENT`. The path check ignores case, as Express routing does.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| A Nest interceptor in the version module | Lives in the version folder | Exception filters write the error reply without it | Misses error responses |
| `@Header()` on each v1 handler | Built in | Applies to successful replies only, and each new route must repeat it | Misses errors and repeats code |
| A Nest `MiddlewareConsumer` in `VersionModule` | Lives in the version folder | Each version module must repeat the wiring | Repeats code in every version |

## Affected Components

| Component | Impact |
|-----------|--------|
| typescript-nestjs-versions | Adds `Retirement`, `loadRetirements`, the middleware, and v1's `RETIREMENT` |

## Consequences

**Positive:**
- Every v1 response carries the headers, errors included.

**Negative:**
- The middleware checks the path of every request.
- The app still serves v1 after the sunset time. No code enforces the sunset.

**Risks:**
- A prefix without its trailing slash would also match `/api/v10/` and `/api/v1x/`. The prefix ends with a slash, and tests cover both paths.

## Related ADRs

- ADR-0006 - related-to
- ADR-0021 - related-to
- ADR-0022 - related-to
