# Interface Contract - rust-axum-versions

The full contract is in `openapi-spec.yaml` in this folder. The app serves no generated document.

## Endpoints

| Method | Path | Success response |
|--------|------|------------------|
| GET | `/api/v1/users/{id}` | 200 with `id` and `name` |
| GET | `/api/v2/users/{id}` | 200 with `id`, `givenName`, and `familyName` |

A v1 request for user 1 returns this body:

```json
{"id":1,"name":"Ada Lovelace"}
```

A v2 request for user 1 returns this body:

```json
{"id":1,"givenName":"Ada","familyName":"Lovelace"}
```

The `id` path parameter is an integer of one to nine ASCII digits. Any other value returns 400 with the error body below. A segment that is not valid UTF-8 gets the message `The id is not valid UTF-8.`

## Error body

An unknown id returns 404 on both versions with this body:

```json
{"error":{"code":"USER_NOT_FOUND","message":"No user has id 999."}}
```

An invalid id returns 400 on both versions with this body:

```json
{"error":{"code":"INVALID_ID","message":"The id \"abc\" is not an integer."}}
```

`serde_json` writes each quote in the message as `\"`.

An unknown version such as `/api/v9/users/1` returns 404 with an empty body. The router fallback in `build_app` answers every unmatched path this way.

## Version aliases

The app has no version aliases. axum matches the literal `/api/vN` segment, so `/api/v01` and `/api/V1` return 404 with an empty body (ADR-0018).

## Breaking changes

A breaking change needs a new major version file. See `breakingChangePolicy` in `component.yml`.
