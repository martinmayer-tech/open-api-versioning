# Verification Report - 0000025-typescript-nestjs-security

## What ran

- The agent copied the component at commit `548c0a0` to a scratch folder. It ran `npm ci` with the new `.npmrc`, then `npm run build`.
- It started `node dist/main.js` with `PORT=18500` and sent real HTTP requests with `curl`. It then stopped the server by process id.
- A second start on port 18501 probed the Express 404 with an encoded `<script>` path.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | 200, 400, 404 for an unknown id, and 404 for `/nothing` | verified | Each response carried `X-Content-Type-Options: nosniff`. None carried `X-Powered-By` |
| REQ-001 AC-2 | `GET /api/v1/users/0`, `/api/v2/users/-1`, `/api/v1/users/9007199254740993`, `/api/v1/users/2147483647` | verified | 400, 400, 400 with `id must be from 1 to 2147483647`, then 404 `USER_NOT_FOUND` |
| REQ-002 AC-1 | `npm ci` in a fresh copy, then the build and the tests | verified | The install ran no package script. The build passed, and 62 of 62 tests passed in the copy |
| REQ-002 AC-2 | Read the workflow | verified | `ubuntu-26.04`, a Node 24 check, the audit step, and `cancel-in-progress` off on `main`. The CI run on the PR confirms the job |
| REQ-002 AC-3 | Read each `uses:` line | verified | The checkout pins a full SHA with the `v4.4.0` comment |

## Other observations

- `GET /api/v1/users/abc` still returns the `ParseIntPipe` 400 with `numeric string is expected`.
- A path outside `/api` gets the Express HTML 404. It escapes the path and sends `Content-Security-Policy: default-src 'none'`.
- A path under `/api` that matches no route gets the Nest JSON 404 with the path in the message.

## NFR

- NFR-001: the live server test keeps its p95 assertion under 50 ms, and it passed in the full suite.
- NFR-002: line coverage is 100% across `src/`.
