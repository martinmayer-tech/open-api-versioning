# Interface Contract - typescript-nestjs-versions

The full contract is in `openapi-spec.yaml` in this folder. The app serves no generated document.

## Endpoints

| Method | Path | Success response |
|--------|------|------------------|
| GET | `/api/v1/users/{id}` | 200 with `id` and `name` |
| GET | `/api/v2/users/{id}` | 200 with `id`, `givenName` and `familyName` |

The `id` path parameter is an integer. `ParseIntPipe` rejects a non-integer value with 400 and the default Nest body.

## Error body

An unknown id returns 404 on both versions with this body:

```json
{"error": {"code": "USER_NOT_FOUND", "message": "No user has id 9."}}
```

An unknown version such as `/api/v9/users/1` also returns 404, with the default Nest body.

## Breaking changes

A breaking change needs a new major version folder. See `breakingChangePolicy` in `component.yml`.
