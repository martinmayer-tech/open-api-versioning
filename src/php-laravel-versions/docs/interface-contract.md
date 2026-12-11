# Interface Contract - php-laravel-versions

The full contract is in `openapi-spec.yaml` in this folder. The app serves no generated document.

## Endpoints

| Method | Path | Success response |
|--------|------|------------------|
| GET | `/api/v1/users/{id}` | 200 with `id` and `name` |
| GET | `/api/v2/users/{id}` | 200 with `id`, `givenName` and `familyName` |

The `id` path parameter is an integer of one to 18 digits. Any other value returns 400 with the error body below. An id with a trailing newline also returns 400.
The message quotes at most the first 64 bytes of the id. It adds `...` when the id is longer (ADR-0033).

## Error body

An unknown id returns 404 on both versions with this body:

```json
{"error":{"code":"USER_NOT_FOUND","message":"No user has id 9."}}
```

A non-digit id, or an id of more than 18 digits, returns 400 on both versions with this body:

```json
{"error":{"code":"INVALID_ID","message":"The id \"abc\" is not an integer."}}
```

An unknown version such as `/api/v9/users/1` returns 404 from Laravel. The body is JSON when the client sends `Accept: application/json` and HTML otherwise.

A method other than GET on a user path returns 405.

## Security headers

Every response carries `X-Content-Type-Options: nosniff` and no `X-Powered-By` (ADR-0029, ADR-0033). That includes the router 404 and the malformed-URL 400.

## Retirement headers

Version 1 is retiring. Every response under `/api/v1/` carries two headers, errors included:

| Header | Value | Meaning |
|--------|-------|---------|
| `Deprecation` | `@1796083200` | v1 became deprecated at 2026-12-01T00:00:00Z (RFC 9745) |
| `Sunset` | `Wed, 30 Jun 2027 23:59:59 GMT` | v1 may stop responding after this time (RFC 8594). The app does not enforce the sunset and keeps serving v1 |

v2 and unknown versions carry neither header. Neither does `/api/v1` without the trailing slash. ADR-0021 sets the values for every prototype.

## Breaking changes

A breaking change needs a new major version folder. See `breakingChangePolicy` in `component.yml`.
