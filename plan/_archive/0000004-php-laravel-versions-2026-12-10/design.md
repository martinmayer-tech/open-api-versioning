# Design - 0000004-php-laravel-versions

## Feature
- Problem: A developer needs a working Laravel example that serves two major API versions side by side, with no coupling between versions.
- Adoption mode: standard-iterative (signal: `src/` beside archive 0000003)
- Feature ID: 0000004-php-laravel-versions
- Version: 0.4.0 (minor bump from 0.3.0)
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As an API client, I fetch a user by id from `/api/v1/users/{id}`, so that I get the v1 shape with one `name` field
  - US-002: As an API client, I fetch a user by id from `/api/v2/users/{id}`, so that I get the v2 shape with `givenName` and `familyName`
  - US-003: As a developer, I add a folder named `VN` under `app/Versions/`, so that the app serves `/api/vN/` with no edit to any other file
- Acceptance criteria confirmed: 5
- Constraints: no version folder references another. Each version has its own folder.
- Integrations: none

## Architecture Layer
- Latency target: p95 under 50 ms per request on the local host
- Availability target: not applicable, local prototype
- Scalability target: not applicable, local prototype
- Security: no auth (ADR-0004). Synthetic data, public classification.
- Data privacy: no regulated data
- Observability: standard defaults (Laravel log to `storage/logs`)
- Cost boundary: not constrained

## Engineering Layer
- Stack: none / PHP 8.3 with Laravel 13 / none / none / none / none / local process / GitHub Actions / Build target: local
- Components: `php-laravel-versions`: serves the users contract in v1 and v2 from one Laravel app
- Data ownership: `php-laravel-versions` owns its in-memory user seed
- Deployment: one local PHP process (`php artisan serve` or the built-in server)
- API versioning: `App\Providers\VersionServiceProvider` lists `app/Versions/V*/routes.php` files whose folder matches `^V[0-9]+$`. It loads each file inside `Route::prefix('api/vN')`. Each version folder holds its own `routes.php` and `UserController`. `AppServiceProvider` binds the `App\Users\UserService` interface to `SeedUserService` in the container. Each controller receives `UserService` by method injection, so a test swaps it with `$this->app->instance()`.

## Component Paths
- src/php-laravel-versions/
- docs/
- plan/
- .github/workflows/
- product.yml

## Scope
- In: v1 and v2 users endpoints, folder-convention route loading, one container-bound service, CI job
- Out: auth, rate limiting, writes, persistence, pagination, header or media-type versioning, OpenAPI UI, the full Laravel skeleton
- Deferred: `Deprecation` and `Sunset` headers (backlog 0000008). They block nothing.

## Assumptions
- Packagist stays reachable from the build host and CI - impact if wrong: no install, no tests

## Risks
- Laravel boot time per request may breach the 50 ms p95 target under the built-in server. Likelihood medium, impact medium. Mitigation: OPcache on for the system test server.
- A stray `VN` folder becomes a live version. Likelihood low, impact low. Mitigation: the name rule needs `V` plus digits and a `routes.php` file.

## Dependencies
- Upstream: none
- Downstream: none
- Approved dependencies: laravel/framework (runtime). phpunit/phpunit 12 (dev). `composer audit` runs in CI.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - v1-users-endpoint | ravintio-implement | TDD loop for one controller and its response shape |
| REQ-002 - v2-users-endpoint | ravintio-implement | TDD loop for one controller and its response shape |
| REQ-003 - version-route-loading | ravintio-implement | TDD loop for the provider, the service binding, and the error rendering |

## Repo Instructions: None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 10 Dec 2026 @ 01:11 PM UTC
