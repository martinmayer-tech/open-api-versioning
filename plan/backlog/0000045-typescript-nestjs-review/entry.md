---
title: "Backlog Entry: 0000045 - TypeScript NestJS review findings"
summary: "Verified engineering, coverage, and security findings for TypeScript NestJS, for pickup by roadmap row 25."
status: "open"
priority: "medium"
theme: "code-improvement"
---
# Backlog Entry: 0000045 - TypeScript NestJS review findings

**Source feature:** 0000035-code-review-sweep

**Source phase:** P2

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-20

---

## Problem

The code review sweep found the issues below in `src/typescript-nestjs-versions/`. Each row quotes its evidence.

### Summary
- Measured line coverage: 100% lines, 99.13% statements, 96% branches, 100% functions via `npx jest --coverage --coverageDirectory=<scratchpad>/ts-cov` (local Node v22.23.5, CI pins Node 24). `collectCoverageFrom` excludes `src/main.ts`.
- Tests: 65 passed / 0 failed, 12 suites, same command.
- Findings: high 0, medium 1, low 5, info 4.
- Audits: `npm audit --omit=dev` found 0 vulnerabilities. Full `npm audit` reports 18 moderate, all dev-only (minimatch via jest/test-exclude).

### Findings
| ID | Severity | Category | Location (file:line) | Finding | Evidence | Suggested fix |
|----|----------|----------|----------------------|---------|----------|---------------|
| TS-01 | medium | security | src/typescript-nestjs-versions/src/configure-app.ts:18 | No Host allowlist. ADR-0029 baseline names `localhost`, `127.0.0.1`, `[::1]`; ADR-0034/0035/0036 apply it to their prototypes, ADR-0031 neither fixes nor accepts it. A DNS-rebinding page can read the API through the loopback bind. New evidence, not an accepted finding. | Live probe on the built app: `curl -si -H 'Host: evil.example' http://127.0.0.1:38123/api/v1/users/1` returned `HTTP/1.1 200 OK` with `{"id":1,"name":"Ada Lovelace"}`. `grep -i host src/` finds no check. | In the existing middleware, answer 400 unless the Host name (port stripped) is `localhost`, `127.0.0.1` or `[::1]`; keep `nosniff` on the 400. Add hardening.spec cases for a foreign and an empty Host. Or record an acceptance in ADR-0031. |
| TS-02 | low | engineering | src/typescript-nestjs-versions/src/main.ts:8 | `PORT` is not validated. A non-numeric value crashes with an unhandled rejection from `void bootstrap()`; `PORT=""` becomes `Number("")` = 0 and binds a random port silently. | `PORT=abc node main.js` -> `RangeError [ERR_SOCKET_BAD_PORT]: options.port should be >= 0 and < 65536. Received type number (NaN).` | Parse `PORT` as an integer 1 to 65535, exit with a clear message otherwise; add `.catch()` to `bootstrap()` that logs and sets `process.exitCode = 1`. |
| TS-03 | low | engineering | src/typescript-nestjs-versions/src/versions/load-version-modules.ts:18 | A `vN` folder without `version.module` crashes start-up with MODULE_NOT_FOUND. docs/risk.md row 1 says the loader needs a `VersionModule` export, implying such a folder is skipped. An empty folder left by a branch switch stops the app. | `mkdir versions/v3` in the built output, then `loadVersionModules()` -> `Error: Cannot find module '.../versions/v3/version.module'` | Skip a folder whose `version.module` does not resolve (check `fs.existsSync` for `.ts`/`.js`), or update docs/risk.md to state that the folder must hold the file. Add a loader test for it. |
| TS-04 | low | engineering | src/typescript-nestjs-versions/package.json:6 | `engines.node` is `>=22` while CI fails on anything but major 24 and ADR-0031 S-004 counts the toolchain as pinned. Local runs on Node 22 are accepted silently (this review ran on v22.23.5). | `"node": ">=22"` vs workflow `if (process.versions.node.split('.')[0] !== '24') process.exit(1)` | Set `engines.node` to `>=24 <25` (optionally `engine-strict=true` in `.npmrc`), or document why 22 stays supported. |
| TS-05 | low | security | .github/workflows/typescript-nestjs-versions.yml:21 | The workflow triggers on `main` and `master`, but `cancel-in-progress` only spares `refs/heads/main`. A push run on `master` can be cancelled, against ADR-0029 "a run on main is never cancelled" if `master` is ever the default branch. | `branches: [ main, master ]` and `cancel-in-progress: ${{ github.ref != 'refs/heads/main' }}` | Drop `master` from both triggers, or exclude `refs/heads/master` as well; update the supply-chain.spec string. |
| TS-06 | low | engineering | src/typescript-nestjs-versions/src/users/parse-user-id.pipe.ts:12 | `id == null` is dead: a non-optional `ParseIntPipe` already throws for null/undefined. | `new ParseIntPipe().transform(undefined, {type:'param'})` -> `throws Validation failed (numeric string is expected)` | Drop `id == null ||`. |
| TS-07 | info | coverage | src/typescript-nestjs-versions/src/configure-app.ts:20 | The `req.url ?? ''` fallback branch is never taken (branch counts `[156, 0]`). Node always sets `req.url` on a server request, so it is near-unreachable. | coverage-final.json branch at 20:18-20:31 `[156, 0]` | Accept, or unit-test the middleware with a bare request object. |
| TS-08 | info | coverage | src/typescript-nestjs-versions/src/main.ts:6-11 | `bootstrap()` (the loopback bind and PORT handling) is excluded from coverage and has no test. The live-server test rebuilds the bind itself (`app.listen(0, '127.0.0.1')`) and does not exercise `main.ts`. | jest.config.js:18 `collectCoverageFrom: ['src/**/*.ts', '!src/main.ts']` | Extract `listenAddress(env)` from main.ts and unit-test it, especially if TS-02 is fixed. |
| TS-09 | info | security | src/typescript-nestjs-versions/package-lock.json | 18 moderate advisories in dev-only dependencies (minimatch GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4 via jest/test-exclude). Not shipped at runtime; CI audits `--omit=dev` only. | `npm audit` -> `18 moderate severity vulnerabilities ... fix available via npm audit fix --force. Will install jest@30.4.2, which is a breaking change` | Track for the next jest bump; no runtime action needed. |
| TS-10 | info | engineering | src/typescript-nestjs-versions/src/versions/v1/users.controller.ts:7, v2/users.controller.ts:7 | Both versions export a class named `UsersController`; Nest route logs show the same name for both. Works, because tokens are class references, but makes logs and stack traces ambiguous. | `export class UsersController` in both files | Optional: `UsersV1Controller` / `UsersV2Controller`. |

### Not findings
- `nosniff` on every response including Express HTML 404 and Nest JSON 404. The app turns off `x-powered-by` (live probe and hardening.spec).
- Bind hard-coded to `127.0.0.1` in main.ts:8. No env var can widen it.
- Id bounds 1..2147483647, `+1`, `1.0`, ` 1` all give 400. The 400 body does not echo the id (`Validation failed (numeric string is expected)`), matching docs/interface-contract.md:12.
- 404 path echo under `/api` is JSON with nosniff: accepted in ADR-0031 S-006, not refiled.
- Retirement headers: `Deprecation: @1796083200`, `Sunset: Wed, 30 Jun 2027 23:59:59 GMT` match the OpenAPI consts. The headers apply case-insensitively (`/API/V1/...` keeps Sunset). `/api/v10/` does not inherit v1 headers. `Retirement` rejects invalid and inverted dates.
- Workflow: `permissions: contents: read`, `persist-credentials: false`. `actions/checkout` pins `11d5960a326750d5838078e36cf38b85af677262`, which `git ls-remote` confirms is tag v4.4.0. No untrusted `github.event` input in run steps. `timeout-minutes: 10`. `npm ci`, audit, tsc, jest with 90% threshold.
- `.npmrc ignore-scripts=true`. Tests pass without install scripts.
- package-lock.json v3: 466 entries, all with `integrity` and all resolved from registry.npmjs.org. The lockfile pins runtime deps exactly.
- `npm audit --omit=dev`: 0 vulnerabilities.
- No credentials found.
- README layout, run steps, port 3000 and `127.0.0.1` match the code. docs/test-coverage.md (100%, 65 tests) matches the measured run.

## Suggested Action

Roadmap row 25 (`0000037-typescript-nestjs-improvement`) picks up this entry. Check each finding again on `main`. Fix it test-first, or accept it in the row ADR under ADR-0038.

## Why Deferred

ADR-0038 gives each component its own row. This row reviews and does not fix.
