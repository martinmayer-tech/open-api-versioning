# Interface Contract - java-spring-versions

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

An invalid id returns 400 on both versions with this body:

```json
{"error":{"code":"INVALID_ID","message":"The id \"abc\" is not an integer."}}
```

Jackson writes each quote in the message as `\"`.

An unknown version such as `/api/v9/users/1` returns 404 with an empty body. Spring throws `InvalidApiVersionException`, and an `@ExceptionHandler` in `WebConfig` maps it to 404.

## Version aliases

Spring parses `v1.0` and `v01` as version 1. The same rule holds for version 2. A capital `V1` returns 404. The app adds no rule to reject these aliases (ADR-0015).

## Breaking changes

A breaking change needs a new major version package. See `breakingChangePolicy` in `component.yml`.
