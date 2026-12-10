# Security Report - typescript-nestjs-versions

**Skill:** [validate-and-accept](../../ravintio-north-star/skills/ravintio-validate-and-accept/SKILL.md)
**Feature:** 0000002-typescript-nestjs-versions
**Wave:** not waved
**Version:** 0.2.0

> It is advisory. The review makes no code changes. All findings need human review before action.

## Summary

**Overall Risk Assessment:** medium for production use, low for the stated local prototype use.
**Components Reviewed:** typescript-nestjs-versions.
**Review Scope:** code review, dependency audit, CI workflow review, threat model.

Counts by severity: critical 0, high 0, medium 2, low 5, informational 3.

The app serves two read-only routes over a hard-coded in-memory dataset. It has no database, no outbound calls, no file reads beyond version discovery and no credentials. Request input cannot reach the dynamic `require`. The main gaps come from the deliberate omission of auth (ADR-0004). Missing audit steps in CI and unpinned tooling add the rest. `npx tsc --noEmit` exits 0 under TypeScript 7.0.2, so R-001 holds in practice.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | medium | auth | typescript-nestjs-versions | `src/versions/v1/users.controller.ts:9-10` and `src/versions/v2/users.controller.ts:9-10` serve user records with no authentication and no rate limiting. ADR-0004 accepts this for local use. Anyone who reaches the port can enumerate ids. | Keep the README warning (README.md:5). Before any shared deployment, add auth and rate limiting at a gateway or with Nest guards and a throttler. | accepted |
| S-002 | medium | dependency | typescript-nestjs-versions | The workflow (`.github/workflows/typescript-nestjs-versions.yml:34-44`) installs and tests but never runs `npm audit`. A dependency that gains a high advisory passes CI. R-003 relies on the P3 run alone. | Add `npm audit --omit=dev --audit-level=high` as a CI step after `npm ci`. | open |
| S-003 | low | dependency | typescript-nestjs-versions | `npm audit` reports 18 moderate advisories, all in the dev-only jest chain (`glob` and `minimatch`, with `@jest/*` packages as dependants). None reaches `dependencies`. The suggested `npm audit fix --force` would downgrade jest to 30.4.2, so do not apply it. | Wait for a jest release that bumps `glob` and `minimatch`. Re-run the audit at each release. | accepted |
| S-004 | low | config | typescript-nestjs-versions | The workflow skips `actions/setup-node` (workflow line 33 comment) and uses `runs-on: ubuntu-latest` (line 22), so the Node version drifts with the runner image. `package.json` has no `engines` field. TypeScript 7 and `@types/node` 26 may break on an older runtime. The workflow also has no `concurrency` group. | Add an `engines` field. Pin the runner image or add `setup-node` pinned by SHA once a trusted SHA exists. Print and assert the Node version. | open |
| S-005 | low | dependency | typescript-nestjs-versions | `package-lock.json` marks `@swc/core@1.16.30` and `@parcel/watcher@2.6.0` as `hasInstallScript`. `npm ci` (workflow line 38) runs these scripts. All 467 lock entries carry integrity hashes and resolve to `registry.npmjs.org`. | Run `npm ci --ignore-scripts` in CI if the tests still pass. Otherwise accept the risk, because both packages have known publishers. | open |
| S-006 | low | data-exposure | typescript-nestjs-versions | `src/main.ts:7` keeps the NestJS defaults. An unknown route returns the default 404 body, which echoes the request path (`Cannot GET /x`). The Express adapter also sends `X-Powered-By`, and no code in `src/` disables it (grep for `x-powered`, `helmet` found nothing). The 400 from `ParseIntPipe` does not echo input. A 500 returns the generic `Internal server error` body. | Call `app.disable('x-powered-by')` on the Express instance and add `helmet` before any shared deployment. Accept the path echo because the body is JSON and not rendered as HTML. | open |
| S-007 | low | injection | typescript-nestjs-versions | `ParseIntPipe` at `src/versions/v1/users.controller.ts:10` and `src/versions/v2/users.controller.ts:10` rejects `1e3`, `1.9`, `0x10`, `1abc` and spaces with a 400 (tested against the installed pipe). It accepts `-1` and `9007199254740993`, which rounds to `9007199254740992`. The 404 body then echoes the rounded id (`src/users/user-not-found.error.ts:4`). No injection sink exists, because the lookup is `Map.get` (`src/users/user.repository.ts:24`). | Bound the id with a custom pipe or `ParseIntPipe` plus a range check, for example 1 to 2147483647. | open |
| S-008 | informational | injection | typescript-nestjs-versions | `src/versions/load-version-modules.ts:12` builds a `require` path from `fs.readdirSync(dir)` entries. Names come from the file system and not from a request. `loadVersionModules` runs once at start (`src/app.module.ts:9`). The name filter at line 4 (`^v[0-9]+$`) has no trailing newline gap, because the JavaScript `$` without the `m` flag matches only at the end of input. `Dirent.isDirectory()` returns false for symlinks, so a symlinked folder does not load. | No change needed for request input. See the threat model for planted folders. | mitigated |
| S-009 | informational | config | typescript-nestjs-versions | `src/main.ts:8` binds `127.0.0.1` in code and reads only `PORT` from the environment. An operator cannot expose the service by setting an environment variable. A non-numeric `PORT` gives `NaN`, which makes `listen` throw at start. | None. Keep the host hard-coded until auth exists. | mitigated |
| S-010 | informational | config | typescript-nestjs-versions | No credentials exist in `src/`, `test/`, `package.json`, the tsconfig files, `jest.config.js` or the workflow (grep for password, secret, token, key found only `persist-credentials: false`). The workflow sets `permissions: contents: read` (lines 17-18), uses `pull_request` and not `pull_request_target`, disables credential persistence (line 31) and sets a 10 minute timeout (line 23). The checkout SHA at line 29 carries a `# v4` comment. This review could not confirm offline that the SHA matches the v4 tag. | Confirm the SHA against the `actions/checkout` release. Keep the current permissions. | mitigated |

## Risk Register Cross-Reference

| Risk | Code verdict | Evidence |
|------|--------------|----------|
| R-001 (TypeScript 7 drops legacy decorators) | Mitigated. | `tsconfig.json` sets `experimentalDecorators` and `emitDecoratorMetadata`. `npx tsc --noEmit` exits 0 on TypeScript 7.0.2. Jest uses `@swc/jest` with `legacyDecorator` (`jest.config.js:9-12`). The register still says open, and an ADR should record the outcome. |
| R-002 (inherited `pack-tests` CI failure) | Not a code risk. Open. | Nothing in the component or the workflow touches `pack-tests`. The human decides at P4. |
| R-003 (dependency gains a high advisory) | Left open in code. | `npm audit --omit=dev --audit-level=high` found 0 today. CI has no audit step (S-002). Exact pins help remediation. |
| R-004 (stray `vN` folder goes live) | Mostly mitigated. | `src/versions/load-version-modules.ts:4` limits names to `v` plus digits. Line 9 requires a directory. Line 13 requires a function export. A stray folder with a valid export still mounts, and a throwing module crashes start. |
| A-001 (npm registry reachable) | Left open. | CI and local setup both need the registry. The lock gives integrity hashes (S-005) but no availability. |

## Dependency Audit

Both commands ran in `src/typescript-nestjs-versions` on 2026-12-10.

- `npm audit --omit=dev --audit-level=high` printed `found 0 vulnerabilities` and exited 0.
- `npm audit` reported 18 moderate, 0 low, 0 high and 0 critical. All 18 sit in the dev-only jest dependency chain, rooted in `glob` (up to 14.0.5) and `minimatch` (7.0.0 to 11.0.7). The advisories concern glob cancellation bypass, ignore-pattern limits and minimatch denial of service.

Provenance came from `npm view` metadata. Every direct dependency uses an exact pin, resolves to `registry.npmjs.org` and carries an integrity hash.

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| @nestjs/common, @nestjs/core, @nestjs/platform-express | 12.6.3 | none (audit) | low | accept. Published by `nestjscore`, repository `nestjs/nest` |
| reflect-metadata | 0.2.2 | none (audit) | low | accept. Maintainer `rbuckton`, repository `rbuckton/reflect-metadata`. Last release March 2024 |
| rxjs | 7.8.2 | none (audit) | low | accept. Maintainers `cartant`, `blesh`, `kwonoj`, repository `reactivex/rxjs` |
| @nestjs/testing | 12.6.3 | none (audit) | low | accept. Dev only. Same publisher as `@nestjs/common` |
| @swc/core | 1.16.30 | none (audit) | low | accept-risk. Publishes through GitHub Actions with SLSA provenance. Has an install script (S-005) |
| @swc/jest | 0.2.39 | none (audit) | low | accept. Maintainers `kdy1`, `kwonoj`, repository `swc-project/pkgs` |
| typescript | 7.0.2 | none (audit) | low | accept. Published by the Microsoft npm accounts |
| jest | 30.5.2 | 18 moderate via `glob` and `minimatch` (dev only) | low | accept-risk (S-003) |
| supertest | 7.3.2 | none (audit) | low | accept. Maintainers include `niftylettuce` and `titanism`, repository `ladjs/supertest` |
| @types/jest, @types/supertest, @types/node | 30.0.0, 7.2.1, 26.6.11 | none (audit) | low | accept. DefinitelyTyped. Dev only, types only |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Load of an attacker-chosen module | Request path or header reaching `require` in `load-version-modules.ts:12` | typescript-nestjs-versions | low | high | Names come from the file system only, so requests cannot reach the call | None for requests |
| Malicious `vN` folder planted on disk | Write access to `src/versions` or a poisoned build artefact | typescript-nestjs-versions | low | high | Name rule, directory check, function export check | `require` runs arbitrary module code. Protect the tree and review new `vN` folders |
| Id enumeration of users | Scripted GET calls to `/api/vN/users/{id}` | typescript-nestjs-versions | medium | low | Only two synthetic records exist | No auth or rate limit (S-001) |
| Path traversal | Crafted `id` value or route | typescript-nestjs-versions | low | low | `ParseIntPipe` rejects non-numeric input. No request value touches a path | None |
| Poisoned dependency | Altered package from a compromised registry or install script | typescript-nestjs-versions | low | high | Exact pins, integrity hashes, npmjs.org only | No CI audit, install scripts run (S-002, S-005) |
| Public exposure of a dev server | Operator changes the bind address | typescript-nestjs-versions | low | medium | Host hard-coded to `127.0.0.1` (`src/main.ts:8`), README warning | The change needs a code edit, so a review step must catch it |
| Fingerprinting and path echo | Probe of unknown routes | typescript-nestjs-versions | medium | low | JSON bodies, generic 500 | `X-Powered-By` and path echo remain (S-006) |
| CI token abuse | Malicious pull request | workflow | low | medium | `permissions: contents: read`, no credential persistence, SHA-pinned checkout, `pull_request` trigger, timeout | Runner image and Node version unpinned (S-004) |

## Recommendations

Top actions before production:

1. Add authentication, authorisation and rate limiting (S-001, ADR-0004 supersession).
2. Add an `npm audit` step to CI (S-002).
3. Disable `X-Powered-By`, add `helmet` and decide on the default error bodies (S-006).
4. Bound the id range and stop the rounded-id echo (S-007).
5. Pin the Node version and runner image, and add an `engines` field (S-004).
6. Evaluate `npm ci --ignore-scripts` in CI (S-005).
7. Re-run the audit when jest releases a fix for `glob` and `minimatch` (S-003).
8. Mark R-001 as mitigated in the register and record the ADR.

## Code review findings

1. `src/versions/v1/users.controller.ts:10` and `src/versions/v2/users.controller.ts:10` - replace `ParseIntPipe` with a pipe that also checks `Number.isSafeInteger` and a lower bound of 1. Both controllers share the change.
2. `src/main.ts:7-8` - disable `x-powered-by` on the Express instance before `listen`.
3. `src/versions/load-version-modules.ts:13` - log a warning when a `vN/version.module` has no `VersionModule` function export, because the filter drops it silently.
4. `.github/workflows/typescript-nestjs-versions.yml:38-41` - add an `npm audit --omit=dev --audit-level=high` step after `npm ci`.
5. `package.json:1-7` - add `"engines": { "node": ">=22" }` or the version the team tests, so CI and local runs agree.

## P3 follow-up

- P3 added an `npm audit --omit=dev --audit-level=high` step to the CI job. This mitigates R-003 in CI.
- P3 added `"engines": { "node": ">=22" }` to `package.json`.
- Findings 1, 2, and 3 stay as recommendations, because the north star asks for minimum logic.
