---
title: "ADR 0010: Laravel version route files loaded by folder convention"
summary: "A service provider loads each app/Versions/VN/routes.php under the api/vN prefix, and the container binds one UserService for every version controller."
status: "accepted"
component: "php-laravel-versions"
version: "0.4.0"
---
# ADR-0010 - Laravel version route files loaded by folder convention

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000004-php-laravel-versions
**Component:** php-laravel-versions
**Decided by:** agent
**Date:** 2026-12-10T13:12:37Z

## Context

The north star asks for parallel major versions joined by injection and convention. A Laravel app lists its routes in `routes/api.php`, which means a central edit per version.

## Decision

- Stack: PHP 8.3, Laravel 13 with no `config/` folder, and PHPUnit 12.5. PHPUnit 13 needs PHP 8.4, which the host lacks.
- `VersionServiceProvider` lists `app/Versions/` folders that match `^V[0-9]+$` and hold a `routes.php`. It loads each file inside `Route::prefix('api/vN')`.
- `AppServiceProvider` binds the `UserService` interface to `SeedUserService` as a singleton. Each version controller takes `UserService` by method injection.
- `UserId::parse` turns a non-digit id into a 400 `INVALID_ID` body. `UserNotFound` renders the 404 `USER_NOT_FOUND` body.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| One `routes/api.php` with a group per version | Laravel idiom | Each version edits a central file | Breaks the convention goal |
| `whereNumber('id')` route constraint | No parse code | A bad id returns 404, not 400 | Differs from the shared contract |
| Full `laravel/laravel` skeleton | Familiar layout | About 60 files the prototype never uses | The north star asks for minimum logic |

## Affected Components

| Component | Impact |
|-----------|--------|
| php-laravel-versions | Defines its layout and routing |

## Consequences

**Positive:**
- A new version touches only its own folder.

**Negative:**
- The provider reads the file system on each boot.
- Framework CORS defaults allow any origin on `api/*`. The data is synthetic and read-only, so the prototype keeps them.
- With no `config/` folder, Laravel would serve the local disk at `/storage`. `AppServiceProvider` turns that off.

**Risks:**
- A stray `VN` folder with a `routes.php` goes live. The name rule limits it.

## Related ADRs

- ADR-0006 - related-to
- ADR-0008 - related-to

## Revision

- Superseded in part by ADR-0039. The app sends no CORS allow header, so the CORS point above does not hold.
