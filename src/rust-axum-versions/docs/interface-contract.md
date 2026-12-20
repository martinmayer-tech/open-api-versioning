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

`serde_json` writes each quote in the message as `\"`. The message quotes at most the first 64 bytes of the id. It adds `...` when the id is longer (ADR-0036).

An unknown version such as `/api/v9/users/1` returns 404 with an empty body. The router fallback in `build_app` answers every unmatched path this way.

## Retirement headers

Version 1 is retiring. Every response under `/api/v1/` carries two headers, errors included:

| Header | Value | Meaning |
|--------|-------|---------|
| `Deprecation` | `@1796083200` | v1 became deprecated at 2026-12-01T00:00:00Z (RFC 9745) |
| `Sunset` | `Wed, 30 Jun 2027 23:59:59 GMT` | v1 may stop responding after this time (RFC 8594). The app does not enforce the sunset and keeps serving v1 |

The `with_retirements` middleware wraps the whole router and adds the headers after the router answers. The 405 response and the 404 for an unmapped v1 path such as `/api/v1/nothing` carry them too. Version 2 and unknown versions carry neither header. ADR-0021 sets the values for every prototype.

## Security headers and hosts

Every response carries `X-Content-Type-Options: nosniff` (ADR-0029, ADR-0036).
The server accepts one `Host` header naming `localhost`, `127.0.0.1`, or `[::1]`, with an optional port from 1 to 65535 and no leading zero. Any other request gets a 400 with this body (ADR-0045):

```json
{"error":{"code":"HOST_NOT_ALLOWED","message":"The Host header is not a loopback name."}}
```

The refusal covers a foreign `Host`, no `Host`, two `Host` headers, and a foreign absolute-form target. `OPTIONS *` with a foreign `Host` gets it too.

## Version aliases

The app has no version aliases. axum matches the literal `/api/vN` segment, so `/api/v01` and `/api/V1` return 404 with an empty body (ADR-0018).

## Breaking changes

A breaking change needs a new major version file. See `breakingChangePolicy` in `component.yml`.
