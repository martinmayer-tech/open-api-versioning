# Verification report (0000037)

## What ran

- A scratch copy of HEAD, built with `npx tsc -p tsconfig.build.json`, then `PORT=8741 node dist/main.js`. It answered `curl` and a raw `nc` request, then stopped by its PID.
- `node dist/main.js` with bad `PORT` values and with folders planted under `dist/versions`.
- `npx tsc --noEmit`, a read of `package.json` and the workflow, and the loader and supply-chain specs.

## Per criterion

| Criterion | Method | Outcome | Observation |
|-----------|--------|---------|-------------|
| REQ-001 AC-1: Foreign host | HTTP request | verified | `Host: evil.example`, `localhost:0`, and `localhost.:8741` got 400 with `HOST_NOT_ALLOWED`, `nosniff`, `Deprecation`, and `Sunset` |
| REQ-001 AC-2: Loopback hosts | HTTP request | verified | `localhost:8741`, `127.0.0.1:8741`, `[::1]:8741`, and `LOCALHOST` got 200 with the v1 user |
| REQ-001 AC-3: Two Host headers | Raw socket | verified | `Host: localhost` then `Host: evil.example` got 400 with `HOST_NOT_ALLOWED` |
| REQ-002 AC-1: Misnamed folder | CLI start | verified | A planted `dist/versions/v01` stopped start-up with exit 1 and `VersionFolderError: Version folder "v01" is not named v, then 1 to 9, then digits.` |
| REQ-002 AC-2: Broken folder | CLI start | verified | An empty `v3` gave `has no version.module`. A `v3` exporting no class gave `exports no VersionModule class` |
| REQ-003 AC-1: Bad port | CLI start | verified | `PORT=abc` printed `PORT must be a whole number from 1 to 65535, not "abc".` and exited with 1. `PORT=0` also failed |
| REQ-003 AC-2: Good port | CLI start | verified | `PORT=8741` served on 127.0.0.1:8741. The unit spec covers the unset default of 3000 |
| REQ-004 AC-1: Static checks pass | CLI | verified | `npx tsc --noEmit` exited 0 with the three stricter flags |
| REQ-004 AC-2: One Node major | File read and a test | verified | `engines.node` reads `>=24 <25`, and `supply-chain.spec.ts` asserts it |
| REQ-004 AC-3: Main only | File read and a test | verified | Both triggers list `branches: [ main ]`, and the spec asserts it |

## Other observations

- `GET /api/v2/users/1` returned 200 with `nosniff` and no retirement headers.
- A failed start-up prints the error message, then a Node stack trace with local file paths. Only the local console sees it.
