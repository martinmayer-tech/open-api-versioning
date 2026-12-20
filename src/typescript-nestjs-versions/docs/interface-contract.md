# Interface Contract - typescript-nestjs-versions

The full contract is in `openapi-spec.yaml` in this folder. The app serves no generated document.

## Endpoints

| Method | Path | Success response |
|--------|------|------------------|
| GET | `/api/v1/users/{id}` | 200 with `id` and `name` |
| GET | `/api/v2/users/{id}` | 200 with `id`, `givenName` and `familyName` |

The `id` path parameter is an integer from 1 to 2147483647. `ParseUserIdPipe` rejects any other value with 400 and the default Nest body.

## Error body

An unknown id returns 404 on both versions with this body:

```json
{"error": {"code": "USER_NOT_FOUND", "message": "No user has id 9."}}
```

An unknown version such as `/api/v9/users/1` also returns 404, with the default Nest body. That body echoes the path.

A request returns 400 on any path unless it carries exactly one `Host` header naming `localhost`, `127.0.0.1`, or `[::1]`. An absolute-form target such as `http://host/path` also returns 400. The body is (ADR-0041):

```json
{"error": {"code": "HOST_NOT_ALLOWED", "message": "The Host header is not a loopback name."}}
```

A path outside `/api` gets the Express HTML 404. Express escapes the path in that page and sends `Content-Security-Policy: default-src 'none'`.

## Security headers

Every response carries `X-Content-Type-Options: nosniff`, errors and the host 400 included. No response carries `X-Powered-By` (ADR-0031).

## Retirement headers

Version 1 is retiring. Every response under `/api/v1/` carries two headers, errors included:

| Header | Value | Meaning |
|--------|-------|---------|
| `Deprecation` | `@1796083200` | v1 became deprecated at 2026-12-01T00:00:00Z (RFC 9745) |
| `Sunset` | `Wed, 30 Jun 2027 23:59:59 GMT` | v1 may stop responding after this time (RFC 8594). The app does not enforce the sunset and still serves v1 |

The `/api/v1/` match ignores case, as Express routing does. v2 responses and unknown versions carry neither header. ADR-0021 sets the values for every prototype.

## Breaking changes

A breaking change needs a new major version folder. See `breakingChangePolicy` in `component.yml`.
