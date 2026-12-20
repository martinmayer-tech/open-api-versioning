# Interface Contract - go-versions

The full contract is in `openapi-spec.yaml` in this folder. The app serves no generated document.

## Endpoints

| Method | Path | Success response |
|--------|------|------------------|
| GET | `/api/v1/users/{id}` | 200 with `id` and `name` |
| GET | `/api/v2/users/{id}` | 200 with `id`, `givenName` and `familyName` |

The `id` path parameter is a whole number from 1 to 2147483647, with no sign and no leading zero (ADR-0042).

## Error body

An unknown id returns 404 on both versions with this body:

```json
{"error":{"code":"USER_NOT_FOUND","message":"No user has id 9."}}
```

Any other id returns 400 on both versions with this body:

```json
{"error":{"code":"INVALID_ID","message":"The id \"abc\" is not a whole number from 1 to 2147483647."}}
```

The message quotes at most the first 64 bytes of the id, followed by `...` when it is longer (ADR-0032).

An unknown version such as `/api/v9/users/1` returns 404 with the plain text body of `net/http`.

A method other than GET on a user path returns 405.

A request returns 400 on any path unless its host is `localhost`, `127.0.0.1`, or `[::1]`, with an optional port. Go reads the host from the `Host` header or from an absolute-form target such as `http://host/path`. The Go server refuses two `Host` headers with its own 400. The app answers with this body (ADR-0042):

```json
{"error":{"code":"HOST_NOT_ALLOWED","message":"The Host header is not a loopback name."}}
```

## Security headers

Every response carries `X-Content-Type-Options: nosniff`, including the mux 404, the mux 405, and the host 400 (ADR-0029, ADR-0032, ADR-0042).

## Retirement headers

Version 1 is retiring. Every response under `/api/v1/` carries two headers, errors and the 405 included:

| Header | Value | Meaning |
|--------|-------|---------|
| `Deprecation` | `@1796083200` | v1 became deprecated at 2026-12-01T00:00:00Z (RFC 9745) |
| `Sunset` | `Wed, 30 Jun 2027 23:59:59 GMT` | v1 may stop responding after this time (RFC 8594). The app does not enforce the sunset and still serves v1 |

v2 responses and unknown versions carry neither header. A request to `/api/v1` gets a redirect to `/api/v1/` without the headers. ADR-0021 sets the values for every prototype.

## Breaking changes

A breaking change needs a new major version package. See `breakingChangePolicy` in `component.yml`.
