# Interface Contract - dotnet-aspnet-versions

The full contract is in `openapi-spec.yaml` in this folder. The app serves no generated document.

## Endpoints

| Method | Path | Success response |
|--------|------|------------------|
| GET | `/api/v1/users/{id}` | 200 with `id` and `name` |
| GET | `/api/v2/users/{id}` | 200 with `id`, `givenName` and `familyName` |

A v1 request for user 1 returns this body:

```json
{"id":1,"name":"Ada Lovelace"}
```

A v2 request for user 1 returns this body:

```json
{"id":1,"givenName":"Ada","familyName":"Lovelace"}
```

The `id` path parameter is an integer of one to nine ASCII digits. Any other value returns 400 with the error body below.

## Error body

An unknown id returns 404 on both versions with this body:

```json
{"error":{"code":"USER_NOT_FOUND","message":"No user has id 999."}}
```

An id that is not one to nine ASCII digits returns 400 on both versions with this body:

```json
{"error":{"code":"INVALID_ID","message":"The id \"abc\" is not an integer."}}
```

System.Text.Json writes each quote in the message as `"`. The JSON value is the same.

An unknown version such as `/api/v9/users/1` returns 404 with an empty body.

## Version aliases

The version parser reads `v1.0`, `v01`, and `V1` as version 1. The same rule holds for version 2. The app adds no rule to reject these aliases (ADR-0012).

## Breaking changes

A breaking change needs a new major version namespace. See `breakingChangePolicy` in `component.yml`.
