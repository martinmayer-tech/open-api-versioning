---
title: "ADR 0025: Laravel retirement headers from a version file and one global middleware"
summary: "A Laravel version folder holds a retirement.php file, and one global middleware adds the Deprecation and Sunset headers to that version's responses."
status: "proposed"
component: "php-laravel-versions"
version: "0.11.0"
---
# ADR-0025 - Laravel retirement headers from a version file and one global middleware

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000013-php-laravel-sunset
**Component:** php-laravel-versions
**Decided by:** agent
**Date:** 2026-12-10T19:28:45Z

## Context

ADR-0021 sets the header values for every prototype. `VersionServiceProvider` loads each `app/Versions/VN/routes.php` by folder name (ADR-0010). The router sends 404 and 405 itself when no route matches, so route middleware never sees those responses.

## Decision

- `App\Versions\Retirement` holds both times and formats both headers.
- A version folder may hold `retirement.php`, which returns a `Retirement`. `VersionServiceProvider` reads it from each `VN` folder and binds a `RetiringVersions` map in the container.
- `App\Http\AddRetirementHeaders` runs as global middleware. It adds the headers when the decoded path starts with `/api/vN/` for a declared version. The router decodes the path the same way before it matches routes.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Route middleware on the version's route group | Lives in the version's route file | Misses the router's own 404 and 405 responses | Misses error responses |
| A `RETIREMENT` constant on the v1 controller | No extra file | Each new controller must repeat it, and the provider must load controllers | Ties the dates to one class |
| An `after` hook in the exception handler | Sees every error | Misses successful responses | Misses 200 responses |

## Affected Components

| Component | Impact |
|-----------|--------|
| php-laravel-versions | Adds `Retirement`, `RetiringVersions`, the middleware, and v1's `retirement.php` |

## Consequences

**Positive:**
- Every v1 response carries the headers, errors included.

**Negative:**
- The middleware checks the path of every request.
- The app still serves v1 after the sunset time. No code enforces the sunset.

**Risks:**
- A prefix without its trailing slash would also match `/api/v10/`. The prefix ends with a slash, and a test checks it.

## Related ADRs

- ADR-0010 - related-to
- ADR-0021 - related-to
