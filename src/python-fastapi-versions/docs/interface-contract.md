# Interface Contract - python-fastapi-versions

The full contract is in `openapi-spec.yaml` in this folder. The app also serves a generated document at `/openapi.json`.

## Endpoints

| Method | Path | Success response |
|--------|------|------------------|
| GET | `/api/v1/users/{id}` | 200 with `id` and `name` |
| GET | `/api/v2/users/{id}` | 200 with `id`, `givenName` and `familyName` |

The `id` path parameter is an integer. A non-integer value returns 422.

## Error body

An unknown id returns 404 on both versions with this body:

```json
{"error": {"code": "USER_NOT_FOUND", "message": "No user has id 9."}}
```

An unknown version such as `/api/v9/` also returns 404, with the default FastAPI body.

## Breaking changes

A breaking change needs a new major version package. See `breakingChangePolicy` in `component.yml`.
