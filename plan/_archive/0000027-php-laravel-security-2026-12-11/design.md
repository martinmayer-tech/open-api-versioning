# Design - 0000027-php-laravel-security

## Feature
- Problem: The Laravel prototype leaves 7 security findings open, from an unchecked bind host to a floating toolchain.
- Adoption mode: standard-iterative (signal: `src/php-laravel-versions` exists)
- Feature ID: 0000027-php-laravel-security
- Version: 0.18.0 (minor bump from 0.17.0)
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As an API client, I get `nosniff` on every response and a short error echo, so that the app exposes no extra surface
  - US-002: As a developer, I start the server bound to loopback only, so that I can't expose it by mistake
  - US-003: As a maintainer, I build on a pinned runner, PHP, and Composer release, so that CI stays reproducible
- Acceptance criteria confirmed: 8
- Constraints: the users contract stays unchanged. The `INVALID_ID` message keeps the rejected id up to 64 bytes.
- Integrations: none

## Architecture Layer
- Latency target: p95 under 50 ms per request on the local host, unchanged
- Availability target: not applicable, local prototype
- Scalability target: not applicable, local prototype
- Security: no auth (ADR-0004). The run applies the ADR-0029 baseline.
- Data privacy: no regulated data
- Observability: unchanged
- Cost boundary: not constrained

## Engineering Layer
- Stack: PHP 8.3 and Laravel 13, unchanged
- Components: `php-laravel-versions`: adds `nosniff`, caps the echo, tightens the id pattern, checks the serve host, and pins CI
- Data ownership: unchanged. `php-laravel-versions` owns its in-memory seed.
- Deployment: unchanged
- A global middleware sets `X-Content-Type-Options: nosniff` on every response and removes `X-Powered-By`.
- The `INVALID_ID` message quotes at most the first 64 bytes of the raw id, cut on a UTF-8 boundary, then `...`.
- `UserId` matches `/^[0-9]{1,18}\z/`, so a trailing newline fails.
- An app `serve` command replaces the framework one. It exits with status 2 on a host that is not loopback.
- The workflow runs on `ubuntu-26.04` with PHP 8.3 and Composer 2.11.4, checks both, and cancels off `main` only.

## Component Paths
- src/php-laravel-versions/
- .github/workflows/php-laravel-versions.yml
- docs/
- plan/
- product.yml

## Scope
- In: the 7 findings of backlog 0000020, tests, and docs
- Out: auth, rate limits, a check on a bare `php -S` start, and any change to the users contract
- Deferred: none

## Assumptions
- Packagist stays reachable from CI - impact if wrong: no `composer audit` run
- `setup-php` serves Composer 2.11.4 - impact if wrong: the job fails at set-up

## Risks
- The app `serve` command fails to replace the framework one. Likelihood medium, impact medium. Mitigation: a test runs `artisan serve --host=0.0.0.0` and checks exit status 2.
- The echo cap splits a multi-byte character. Likelihood medium, impact low. Mitigation: `mb_strcut` cuts on a character boundary.

## Dependencies
- Upstream: none
- Downstream: rows 19 to 21 follow the same baseline
- Approved dependencies: no new dependency

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - reduced-surface | ravintio-implement | TDD loop for the middleware, the echo cap, and the pattern |
| REQ-002 - loopback-serve | ravintio-implement | TDD loop for the `serve` command exit |
| REQ-003 - pinned-ci | ravintio-implement | Workflow checked by a test that reads the file |

## Repo Instructions: None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 11 Dec 2026 @ 03:10 AM UTC
