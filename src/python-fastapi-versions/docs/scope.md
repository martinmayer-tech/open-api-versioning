# Scope - python-fastapi-versions

## In scope

- `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}`.
- Discovery of version packages by the `vN` naming rule.
- One shared `UserService` injected with `Depends`.
- A CI job that runs the component tests.

## Out of scope

- Authentication and rate limiting.
- Write endpoints, persistence, and pagination.
- Header or media-type versioning.

## Deferred

- `Deprecation` and `Sunset` headers. See the backlog entry `plan/backlog/0000008-version-sunset-headers/entry.md`.
