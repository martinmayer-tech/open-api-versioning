# Execution Plan - Laravel code improvement

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000039-php-laravel-improvement
**Version:** 0.24.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-patched-dependencies.md](requirements/req-001-patched-dependencies.md) | The lock file holds symfony and guzzle releases with no published advisory. |
| [req-002-retirement-headers-on-errors.md](requirements/req-002-retirement-headers-on-errors.md) | A malformed v1 URL gets 400 with both retirement headers. |
| [req-003-host-allowlist.md](requirements/req-003-host-allowlist.md) | The app answers 400 to a Host header outside localhost, 127.0.0.1, and [::1]. |
| [req-004-serve-guard-and-ci.md](requirements/req-004-serve-guard-and-ci.md) | Tests cover both serve guard branches, the workflow triggers on main only, and the docs match the code. |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Security | Known advisories in the lock file | 0 | `composer audit --locked` in CI |
| NFR-002 | Quality | Line coverage of `app/` | 95% or more | PCOV clover report in CI, gate at 90% |
| NFR-003 | Performance | Live server p95 latency | Under 50 ms | `LiveServerTest` |

## API Summary

No endpoint changes. A foreign host gets 400 on every path.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | `/api/v1/users/{id}` | Unchanged, plus retirement headers on the malformed-URL 400 | REQ-002 |
| any | any | 400 for a foreign `Host` | REQ-003 |

## Data Model Summary

No change to the data model.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| Seed user | php-laravel-versions | id, name | none |

## Component Interactions

```mermaid
flowchart LR
    C[Client] --> H[TrustedHost check]
    H --> S[SecurityHeaders]
    S --> R[AddRetirementHeaders]
    R --> P[ValidatePathEncoding]
    P --> V[Version routes]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Lock file update | Every PHPUnit suite | U1 |
| Middleware order | `tests/Feature/RetirementTest.php`, `tests/Feature/HardeningTest.php` | U2 |
| Workflow triggers | `tests/Unit/WorkflowTest.php` | U3 |
| Serve tests | `tests/System/ServeCommandTest.php` | U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/php-laravel-versions/composer.lock` | 50a2219 | U1 |
| `src/php-laravel-versions/bootstrap/app.php` | ed0cb03 | U2 |
| `src/php-laravel-versions/app/Http/TrustedHost.php` | new | U2 |
| `src/php-laravel-versions/tests/Feature/RetirementTest.php` | 50bac52 | U2 |
| `src/php-laravel-versions/tests/Feature/HardeningTest.php` | ed0cb03 | U2 |
| `src/php-laravel-versions/tests/Feature/ServeGuardTest.php` | new | U3 |
| `src/php-laravel-versions/tests/System/LiveServerTest.php` | 50bac52 | U3 |
| `src/php-laravel-versions/tests/Unit/WorkflowTest.php` | ed0cb03 | U3 |
| `.github/workflows/php-laravel-versions.yml` | ed0cb03 | U3 |
| `src/php-laravel-versions/README.md` | ed0cb03 | U4 |
| `src/php-laravel-versions/docs/test-coverage.md` | ed0cb03 | U4 |
| `src/php-laravel-versions/component.yml` | ed0cb03 | U4 |
| `docs/decisions-index.md` | 7a32bc4 | U4 |

## Concurrency plan

Units: U1 (REQ-001 dependencies), U2 (REQ-002 and REQ-003 middleware), U3 (REQ-004 tests and CI), U4 (living docs)

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `composer.lock`, `vendor/` | 1 | Every later unit tests against the updated `vendor/` | `vendor/` |
| U2 | U1 | `bootstrap/app.php`, `app/Http/TrustedHost.php`, feature tests | 2 | - | none |
| U3 | U1 | serve tests, `LiveServerTest.php`, `WorkflowTest.php`, the workflow | 2 | - | none |
| U4 | U2, U3 | README, component docs, `component.yml`, `docs/` indexes | 3 | Documents the final state of U1 to U3 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | symfony 7.4.27 and guzzle 8.8.1 fit the `^13.46` framework range. | The update needs a framework bump and its own ADR. |

## Open Questions

None.
