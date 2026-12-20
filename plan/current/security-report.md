# Security Report - NestJS improvement

**Skill:** `ravintio-validate-and-accept`
**Feature:** 0000037-typescript-nestjs-improvement
**Version:** 0.26.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** typescript-nestjs-versions
**Review Scope:** code review, dependency audit, and threat model

A subagent with a fresh context reviewed the branch diff against a built copy, using raw sockets and `curl`. It sent more than 40 crafted `Host` values, and each one got the right answer. It found no critical, high, or medium issue. The agent fixed four low or informational findings test-first and accepted the rest.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | low | config | typescript-nestjs-versions | An absolute-form target such as `http://evil.com/api/v1/users/1` dropped the v1 retirement headers. The middleware also ignored its authority | Refuse any target that is not origin-form | mitigated: `src/configure-app.ts`, `test/unit/configure-app.spec.ts` |
| S-002 | low | config | typescript-nestjs-versions | The loader skipped a symbolic link under `src/versions` with no error | Stop start-up and name the link | mitigated: `src/versions/load-version-modules.ts` |
| S-003 | informational | config | typescript-nestjs-versions | The `.js` or `.ts` file check differed from `require` resolution. A folder named `version.module.js` gave a raw `MODULE_NOT_FOUND` with an absolute path | Resolve with `require.resolve` and report the folder | mitigated: same file |
| S-004 | informational | config | typescript-nestjs-versions | An empty versions folder started an app with no routes | Stop start-up | mitigated: same file |
| S-005 | informational | config | typescript-nestjs-versions | A version module runs its side effects before the loader checks its exports | None. `require` must run the module to read it. Name checks run first for every folder | accepted |
| S-006 | informational | data-exposure | typescript-nestjs-versions | A failed start-up prints a stack trace with local paths | None. Only the local console sees it | accepted |
| S-007 | informational | data-exposure | typescript-nestjs-versions | The Nest JSON 404 and a bad-JSON 400 echo input | None. Both go out as JSON with `nosniff`. ADR-0031 accepted the 404 echo | accepted |
| S-008 | informational | config | typescript-nestjs-versions | Node answers a malformed request, such as a NUL in `Host`, with an empty 400 before the middleware runs | None in the app | accepted |

Credentials: the review searched the diff for key, token, and private-key patterns and found none. Path traversal: the app reads no file built from user input. No response carried a CORS header, a preflight from a foreign origin included.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| All 443 lock entries | as locked | none (`npm audit`, full and runtime) | n/a | none |
| `glob` (dev, override) | 15.0.9 | none | n/a | none |
| `minimatch` (dev, override) | 11.0.19 | none | n/a | none |
| 95 runtime packages | as locked | none (OSV querybatch) | n/a | none |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| DNS rebinding reads the local API | A web page resolves its own name to 127.0.0.1 | typescript-nestjs-versions | low | medium | One allowed `Host` header, counted in `req.rawHeaders`, and origin-form targets only | none |
| A stray version folder goes live or stops the app | A folder, link, or file under `src/versions` | typescript-nestjs-versions | low | low | Start-up stops and names the entry | A valid `vN` folder still goes live with no review step |
| A dev package runs a harmful install script | `npm ci` on a developer machine | typescript-nestjs-versions | low | medium | `.npmrc` sets `ignore-scripts=true` | none |

## Risk register cross-check

| Risk | Verdict | Evidence |
|------|---------|----------|
| R-001 | mitigated | A `node_modules` folder under `src/versions` stopped start-up with an error that names it |
| R-002 | mitigated | `tsc --noEmit` exits 0 with the three stricter flags |
| R-003 | mitigated | Two `Host` headers in either order, and in mixed case, got 400 |
| A-001 | holds | The overrides are in effect, the full audit reports 0, and all 164 tests pass |

## Recommendations

1. Keep the prototype on loopback, as ADR-0004 requires.
2. Keep CI on Node 24, which `engines` names.
