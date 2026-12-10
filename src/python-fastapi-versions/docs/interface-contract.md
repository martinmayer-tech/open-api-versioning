# Interface Contract - python-fastapi-versions

The full contract is in `openapi-spec.yaml` in this folder. The app serves no `/docs`, `/redoc`, or `/openapi.json` route (ADR-0030).

## Endpoints

| Method | Path | Success response |
|--------|------|------------------|
| GET | `/api/v1/users/{id}` | 200 with `id` and `name` |
| GET | `/api/v2/users/{id}` | 200 with `id`, `givenName`, and `familyName` |

The `id` path parameter is an integer from 1 to 2147483647. Any other value returns 422.

## Error body

An unknown id returns 404 on both versions with this body:

```json
{"error": {"code": "USER_NOT_FOUND", "message": "No user has id 9."}}
```

An unknown version such as `/api/v9/` also returns 404, with the default FastAPI body.

## Retirement headers

Version 1 is retiring. Every response under `/api/v1/` carries two headers, errors included:

| Header | Value | Meaning |
|--------|-------|---------|
| `Deprecation` | `@1796083200` | v1 became deprecated at 2026-12-01T00:00:00Z (RFC 9745) |
| `Sunset` | `Wed, 30 Jun 2027 23:59:59 GMT` | RFC 8594 expects v1 to stop responding at this time. The app does not enforce it and still serves v1 |

v2 responses and unknown versions carry neither header. ADR-0021 sets the values for every prototype.

## Security headers

Every response carries `X-Content-Type-Options: nosniff`, errors included (ADR-0029).

## Breaking changes

A breaking change needs a new major version package. See `breakingChangePolicy` in `component.yml`.
