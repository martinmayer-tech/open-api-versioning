# Execution Plan - PHP Laravel versions prototype

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000004-php-laravel-versions
**Version:** 0.4.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-v1-users-endpoint.md](requirements/req-001-v1-users-endpoint.md) | v1 users endpoint returns `id` and `name` |
| [req-002-v2-users-endpoint.md](requirements/req-002-v2-users-endpoint.md) | v2 users endpoint returns `id`, `givenName`, and `familyName` |
| [req-003-version-route-loading.md](requirements/req-003-version-route-loading.md) | Version route files load by folder convention and share one container-bound service |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Read latency on the local host | p95 under 50 ms | 100 sequential requests in the system test |
| NFR-002 | Quality | Line coverage of `app/` | 90% or more | `phpunit --coverage-text` with PCOV in CI |
| NFR-003 | Security | Known advisories in Composer packages | 0 | `composer audit` in P3 and in CI |

## API Summary

The full contract is in `src/php-laravel-versions/docs/openapi-spec.yaml`.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /api/v1/users/{id} | Read a user in the v1 shape | REQ-001 |
| GET | /api/v2/users/{id} | Read a user in the v2 shape | REQ-002 |

## Data Model Summary

The full schema is in `src/php-laravel-versions/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| User | php-laravel-versions | id, givenName, familyName | none |

## Component Interactions

```mermaid
flowchart LR
    C[Client] -->|GET /api/v1| V1[Versions/V1 UserController]
    C -->|GET /api/v2| V2[Versions/V2 UserController]
    P[VersionServiceProvider] -->|loads routes.php| V1
    P -->|loads routes.php| V2
    K[Laravel container] -->|injects UserService| V1
    K -->|injects UserService| V2
    K -->|binds| S[SeedUserService]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test file | `phpunit.xml` sets the `Unit`, `Feature`, and `System` suites under `tests/` | U1 |
| Workflow job edit | none found | U4 |
| Public interface change | none found | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/php-laravel-versions/composer.json` | new | U1 |
| `src/php-laravel-versions/bootstrap/` | new | U1 |
| `src/php-laravel-versions/public/index.php` | new | U1 |
| `src/php-laravel-versions/app/Users/` | new | U1 |
| `src/php-laravel-versions/app/Providers/` | new | U1 |
| `src/php-laravel-versions/app/Versions/V1/` | new | U2 |
| `src/php-laravel-versions/app/Versions/V2/` | new | U3 |
| `.github/workflows/php-laravel-versions.yml` | new | U4 |
| `product.yml` | e042190 | U1 |
| `docs/component-registry.md` | e042190 | U5 |
| `docs/dependency-graph.md` | e042190 | U5 |
| `docs/architecture-overview.md` | e042190 | U5 |
| `docs/api-index.md` | e042190 | U5 |
| `docs/decisions-index.md` | e042190 | U5 |

## Concurrency plan

Units: U1 skeleton, users core, providers, and error rendering. U2 V1 folder. U3 V2 folder. U4 CI job. U5 living docs. U6 loading and system tests.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `composer.json`, `composer.lock`, `phpunit.xml`, `artisan`, `bootstrap/`, `public/`, `storage/`, `app/Users/`, `app/Providers/`, `tests/TestCase.php`, `tests/Unit/`, `product.yml` | 1 | Every later unit uses the providers and the users core | lock:composer.lock |
| U2 | U1 | `app/Versions/V1/`, `tests/Feature/V1Test.php` | 2 | none | none |
| U3 | U1 | `app/Versions/V2/`, `tests/Feature/V2Test.php` | 2 | none | none |
| U4 | U1 | `.github/workflows/php-laravel-versions.yml` | 2 | none | none |
| U6 | U2, U3 | `tests/Feature/VersionLoadingTest.php`, `tests/System/` | 3 | none | port:ephemeral |
| U5 | U2, U3 | `src/php-laravel-versions/README.md`, `src/php-laravel-versions/docs/`, `src/php-laravel-versions/component.yml`, `docs/` | 3 | none | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Packagist stays reachable from the build host and CI | No install, no tests |

## Open Questions

None.
