# Interface Contract - php-laravel-versions

The full contract is in `openapi-spec.yaml` in this folder. The app serves no generated document.

## Endpoints

| Method | Path | Success response |
|--------|------|------------------|
| GET | `/api/v1/users/{id}` | 200 with `id` and `name` |
| GET | `/api/v2/users/{id}` | 200 with `id`, `givenName` and `familyName` |

The `id` path parameter is an integer of one to 18 digits. Any other value returns 400 with the error body below.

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

## Breaking changes

A breaking change needs a new major version folder. See `breakingChangePolicy` in `component.yml`.
