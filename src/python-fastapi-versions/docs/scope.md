# Scope - python-fastapi-versions

## In scope

- `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}`.
- Discovery of version packages by the `vN` naming rule.
- One shared `UserService` injected with `Depends`.
- A CI job that runs the component tests.
- `Deprecation` and `Sunset` headers on every v1 response (ADR-0021).

## Out of scope

- Authentication and rate limiting.
- Write endpoints, persistence, and pagination.
- Header or media-type versioning.

## Deferred

- None.
