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
The message quotes at most the first 64 bytes of the id. It adds `...` when the id is longer (ADR-0034).

## Error body

An unknown id returns 404 on both versions with this body:

```json
{"error":{"code":"USER_NOT_FOUND","message":"No user has id 999."}}
```

An invalid id returns 400 on both versions with this body:

```json
{"error":{"code":"INVALID_ID","message":"The id \"abc\" is not an integer."}}
```

ASP.NET Core writes each quote in the message as `\"`, as a live request showed in P3.

An unknown version such as `/api/v9/users/1` returns 404 with an empty body. So does an empty id, such as `/api/v1/users/` (ADR-0043).

## Security headers and hosts

Every response carries `X-Content-Type-Options: nosniff` and no `Server` header (ADR-0029, ADR-0034).
The app accepts the `Host` values `localhost`, `127.0.0.1`, and `[::1]` with any port. Any other `Host`, or none, gets a 400 with this body (ADR-0043):

```json
{"error":{"code":"HOST_NOT_ALLOWED","message":"The Host header is not a loopback name."}}
```

Kestrel answers 400 to two `Host` headers and to an absolute-form target whose authority differs from the `Host` header.

## Retirement headers

Version 1 is retiring. Every response under a v1 path carries two headers, errors included:

| Header | Value | Meaning |
|--------|-------|---------|
| `Deprecation` | `@1796083200` | v1 became deprecated at 2026-12-01T00:00:00Z (RFC 9745) |
| `Sunset` | `Wed, 30 Jun 2027 23:59:59 GMT` | v1 may stop responding after this time (RFC 8594). The app does not enforce the sunset and keeps serving v1 |

The middleware reads the version segment with the same parser as routing, so the aliases below carry the headers too. Version 2 and unknown versions carry neither header. ADR-0021 sets the values for every prototype.

## Version aliases

The version parser reads `v1.0`, `v01`, and `V1` as version 1. The same rule holds for version 2. The app adds no rule to reject these aliases (ADR-0012).

## Breaking changes

A breaking change needs a new major version namespace. See `breakingChangePolicy` in `component.yml`.
