# Execution Plan - Laravel sunset headers

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000013-php-laravel-sunset
**Version:** 0.11.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-v1-retirement-headers.md](requirements/req-001-v1-retirement-headers.md) | Every v1 response carries both retirement headers |
| [req-002-retirement-by-convention.md](requirements/req-002-retirement-by-convention.md) | A version declares a `retirement.php`, and the app adds its headers |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Read latency on the local host | p95 under 50 ms | The existing live server test |
| NFR-002 | Quality | Test coverage | 90% line coverage or more for `app/` | `vendor/bin/phpunit --coverage-text` with PCOV |

## API Summary

The full contract is in `src/php-laravel-versions/docs/openapi-spec.yaml`. No endpoint changes. v1 responses gain two headers.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /api/v1/users/{id} | Read a user in the v1 shape, with retirement headers | REQ-001 |

## Data Model Summary

No change. The full schema is in `src/php-laravel-versions/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| User | php-laravel-versions | id, given name, family name | none |

## Component Interactions

```mermaid
flowchart LR
    C[Client] -->|GET /api/v1| M[Retirement header step]
    M --> V1[v1 handler]
    L[Version loader] -->|reads retirement.php| P[v1 files]
    L -->|registers prefix and headers| M
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| `VersionServiceProvider` gains `retirements()` and a `register()` binding | `tests/Unit/VersionDiscoveryTest.php` calls `discover()` only, which keeps its signature | U2 |
| `bootstrap/app.php` appends a global middleware | Every feature test boots the app. None asserts the middleware list | U2 |
| v1 responses gain two headers | none found: no test asserts the absence of a header | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/php-laravel-versions/app/Versions/Retirement.php` | new | U1 |
| `src/php-laravel-versions/tests/Unit/RetirementTest.php` | new | U1 |
| `src/php-laravel-versions/app/Providers/VersionServiceProvider.php` | 50a2219 | U2 |
| `src/php-laravel-versions/app/Http/AddRetirementHeaders.php` | new | U2 |
| `src/php-laravel-versions/app/Versions/RetiringVersions.php` | new | U2 |
| `src/php-laravel-versions/app/Versions/V1/retirement.php` | new | U2 |
| `src/php-laravel-versions/bootstrap/app.php` | 50a2219 | U2 |
| `src/php-laravel-versions/tests/Feature/RetirementTest.php` | new | U2 |
| `src/php-laravel-versions/tests/Feature/V1Test.php` | 50a2219 | U2 |
| `src/php-laravel-versions/tests/Feature/V2Test.php` | 50a2219 | U2 |
| `src/php-laravel-versions/tests/System/LiveServerTest.php` | 50a2219 | U2 |

## Concurrency plan

Units: U1, U2, U3

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `app/Versions/Retirement.php`, `tests/Unit/RetirementTest.php` | 1 | U2 needs the class | none |
| U2 | U1 | `app/Providers/VersionServiceProvider.php`, `app/Http/AddRetirementHeaders.php`, `app/Versions/RetiringVersions.php`, `app/Versions/V1/retirement.php`, `bootstrap/app.php`, `tests/Feature/RetirementTest.php`, `tests/Feature/V1Test.php`, `tests/Feature/V2Test.php`, `tests/System/LiveServerTest.php` | 2 | It needs U1 | none |
| U3 | U2 | `src/php-laravel-versions/docs/`, `README.md`, `component.yml`, `docs/api-index.md`, `docs/architecture-overview.md`, `docs/component-registry.md`, `docs/dependency-graph.md` | 3 | Living docs describe the built code | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Packagist stays reachable from the build host and CI | No install, no tests |

## Open Questions

None.
