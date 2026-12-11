# Execution Plan - Laravel security findings

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000027-php-laravel-security
**Version:** 0.18.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-reduced-surface.md](requirements/req-001-reduced-surface.md) | `nosniff` everywhere, a 64-byte echo cap, and a strict id pattern |
| [req-002-loopback-serve.md](requirements/req-002-loopback-serve.md) | An app `serve` command that refuses a host that is not loopback |
| [req-003-pinned-ci.md](requirements/req-003-pinned-ci.md) | A pinned runner, PHP minor, and Composer release |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Read latency on the local host | p95 under 50 ms | The existing system test |
| NFR-002 | Quality | Test coverage | 90% of lines | The CI coverage gate |

## API Summary

The full contract is in `src/php-laravel-versions/docs/openapi-spec.yaml`. The users routes keep their shape. A long bad id gets a capped echo.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /api/v1/users/{id} | Read a user in the v1 shape | REQ-001 |
| GET | /api/v2/users/{id} | Read a user in the v2 shape | REQ-001 |

## Data Model Summary

No change. The full schema is in `src/php-laravel-versions/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| User | php-laravel-versions | id, given name, family name | none |

## Component Interactions

```mermaid
flowchart LR
    D[Developer] -->|--host| S[app serve command]
    S -->|loopback only| P[PHP built-in server]
    C[Client] --> H[SecurityHeaders middleware]
    H --> R[Version routes]
    R --> U[UserId and controllers]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Echo cap | `tests/Unit/ErrorBodyTest.php` and `tests/System/LiveServerTest.php` assert the short `abc` message, still valid | U1 |
| `nosniff` | none found | U1 |
| Id pattern | `tests/Unit/UserIdTest.php` covers valid and invalid ids, still valid | U1 |
| Serve check | none found | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/php-laravel-versions/app/Http/SecurityHeaders.php` | new | U1 |
| `src/php-laravel-versions/bootstrap/app.php` | 50bac52 | U1 |
| `src/php-laravel-versions/app/Users/UserId.php` | 50a2219 | U1 |
| `src/php-laravel-versions/app/Users/InvalidUserId.php` | 50a2219 | U1 |
| `src/php-laravel-versions/tests/Feature/HardeningTest.php` | new | U1 |
| `src/php-laravel-versions/tests/Unit/UserIdTest.php` | 50a2219 | U1 |
| `src/php-laravel-versions/app/Console/ServeCommand.php` | new | U2 |
| `src/php-laravel-versions/app/Console/LoopbackHost.php` | new | U2 |
| `src/php-laravel-versions/tests/Unit/LoopbackHostTest.php` | new | U2 |
| `src/php-laravel-versions/tests/System/ServeCommandTest.php` | new | U2 |
| `src/php-laravel-versions/tests/Unit/WorkflowTest.php` | new | U3 |
| `.github/workflows/php-laravel-versions.yml` | 50a2219 | U3 |
| `src/php-laravel-versions/README.md` | 50bac52 | U4 |
| `src/php-laravel-versions/component.yml` | 4a2609f | U4 |
| `src/php-laravel-versions/docs/interface-contract.md` | 50bac52 | U4 |
| `src/php-laravel-versions/docs/openapi-spec.yaml` | 50bac52 | U4 |
| `src/php-laravel-versions/docs/dependencies.md` | 50a2219 | U4 |
| `src/php-laravel-versions/docs/risk.md` | 50a2219 | U4 |
| `src/php-laravel-versions/docs/scope.md` | 4a2609f | U4 |
| `src/php-laravel-versions/docs/test-coverage.md` | 50bac52 | U4 |

## Concurrency plan

Units: U1 (REQ-001 reduced surface), U2 (REQ-002 loopback serve), U3 (REQ-003 pinned CI), U4 (living docs)

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | Middleware, `UserId`, `InvalidUserId`, their tests | 1 | One PHPUnit run per batch | `vendor/` |
| U2 | U1 | `app/Console/`, its tests | 2 | Registers the command in `bootstrap/app.php`, which U1 edits | `vendor/` |
| U3 | U2 | The workflow, its test | 3 | Runs the PHPUnit suite that U2 extends | `vendor/` |
| U4 | U3 | `docs/`, component docs, README, `component.yml` | 4 | Documents the final state of U1 to U3 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Packagist stays reachable from CI | No `composer audit` run |

## Open Questions

None.
