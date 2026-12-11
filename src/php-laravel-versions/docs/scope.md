# Scope - php-laravel-versions

## In scope

- `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}`.
- Folder-convention loading of version route files.
- One `UserService` interface that the container binds to an in-memory seed.
- A CI job that runs the component tests.
- `Deprecation` and `Sunset` headers on every v1 response (ADR-0021).
- `nosniff`, a 64-byte cap on the echoed id, and a `serve` command that binds only loopback (ADR-0033).

## Out of scope

- Authentication and rate limiting.
- Write endpoints, persistence, and pagination.
- Header or media-type versioning and an OpenAPI UI.
- The full `laravel/laravel` skeleton.
- A check on a bare `php -S` start, which bypasses Laravel (ADR-0033).

## Deferred

- None.
