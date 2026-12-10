# Scope - typescript-nestjs-versions

## In scope

- `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}`.
- Loading of version modules by the `vN` folder rule.
- One shared `UserService` injected through `UsersCoreModule`.
- A CI job that runs the component tests.
- Security hardening from ADR-0031: the `nosniff` header, no `X-Powered-By` header, id bounds, and no install scripts.
- `Deprecation` and `Sunset` headers on every v1 response (ADR-0021).

## Out of scope

- Authentication and rate limiting.
- Write endpoints, persistence, and pagination.
- Header or media-type versioning and an OpenAPI UI.

## Deferred

- None.
