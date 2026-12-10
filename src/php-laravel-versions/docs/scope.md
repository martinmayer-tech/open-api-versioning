# Scope - php-laravel-versions

## In scope

- `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}`.
- Folder-convention loading of version route files.
- One `UserService` interface that the container binds to an in-memory seed.
- A CI job that runs the component tests.

## Out of scope

- Authentication and rate limiting.
- Write endpoints, persistence, and pagination.
- Header or media-type versioning and an OpenAPI UI.
- The full `laravel/laravel` skeleton.

## Deferred

- `Deprecation` and `Sunset` headers. See the backlog entry `plan/backlog/0000008-version-sunset-headers/entry.md`.
