# Verification Report - 0000002-typescript-nestjs-versions

## What ran

- `npm run build`, then `node dist/main.js` on `127.0.0.1:8781`, stopped after the checks.
- A second built server on port `8782` with a temporary `src/versions/v3/version.module.ts`. The agent stopped it and removed the folder and `dist/`.
- The `override` tests in `test/api/loading.spec.ts`: a Nest app with one `overrideProvider(UserService)` entry, called over HTTP with `supertest`.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1: v1 shape | HTTP `GET /api/v1/users/1` | verified | 200, body holds `id` 1 and `name` "Ada Lovelace" only |
| REQ-001 AC-2: v1 unknown id | HTTP `GET /api/v1/users/999` | verified | 404, `error.code` `USER_NOT_FOUND` |
| REQ-001 AC-3: v1 bad id | HTTP `GET /api/v1/users/abc` | verified | 400 |
| REQ-002 AC-1: v2 shape | HTTP `GET /api/v2/users/1` | verified | 200, body holds `id`, `givenName`, and `familyName` only |
| REQ-002 AC-2: v2 unknown id | HTTP `GET /api/v2/users/999` | verified | 404, `error.code` `USER_NOT_FOUND` |
| REQ-002 AC-3: v2 bad id | HTTP `GET /api/v2/users/abc` | verified | 400 |
| REQ-003 AC-1: new folder mounts | Added `src/versions/v3/`, rebuilt, `GET /api/v3/ping` | verified | 200 `{"version":3}`. `git status` listed only the new folder |
| REQ-003 AC-2: unknown version | HTTP `GET /api/v9/users/1` | verified | 404 |
| REQ-003 AC-3: one override for all | In-process app with one override, HTTP calls to v1 and v2 | verified | 2 of 2 override checks passed |

No criterion is `not-verifiable`.
