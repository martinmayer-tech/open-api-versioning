# Security Report - 0000025-typescript-nestjs-security

**Scope:** the change in this run: `src/configure-app.ts`, `src/users/parse-user-id.pipe.ts`, both users controllers, `.npmrc`, and the workflow. The reviewer ran live probes against the built app on `127.0.0.1:18500` and `18501`.

## Backlog 0000018 findings

| Finding | Outcome | Evidence |
|---------|---------|----------|
| 0000002 S-002 no audit in CI | fixed before this row | The workflow runs `npm audit --omit=dev --audit-level=high`. `test/unit/supply-chain.spec.ts` keeps it |
| 0000002 S-004 drifting runner and Node | fixed | `ubuntu-26.04`, a Node 24 check, `engines`, and a concurrency group that spares `main` |
| 0000002 S-005 install scripts | fixed | `.npmrc` sets `ignore-scripts=true`. The tests pass without the scripts |
| 0000002 S-006 banner and path echo | fixed, echo accepted | No `X-Powered-By`, and `nosniff` on every response. ADR-0031 accepts the JSON path echo |
| 0000002 S-007 unbounded id | fixed | `ParseUserIdPipe` answers 400 outside 1 to 2147483647 |

## Findings in this run

| ID | Finding | Location | Severity | Mitigation | Status |
|----|---------|----------|----------|------------|--------|
| S-001 | A path outside `/api` gets the Express HTML 404, which echoes the path. Express escapes it and sends `default-src 'none'`. | Express final handler | Low | Escaping, the CSP header, and `nosniff` | accepted |
| S-002 | The Nest JSON 404 under `/api` echoes the path in its message. | Nest router | Low | JSON body and `nosniff` | accepted (ADR-0031) |
| S-003 | The pipe throws a fixed message. No request data reaches it. | `src/users/parse-user-id.pipe.ts` | Low | Not needed | mitigated |
| S-004 | The header middleware runs before the router, so every error keeps `nosniff`. | `src/configure-app.ts` | Low | Tests and live probes | mitigated |
| S-005 | 18 moderate advisories stay in the dev-only Jest chain, as 0000002 S-003 accepted. None reaches `dependencies`. | `package-lock.json` | Low | `npm audit --omit=dev` in CI | accepted |
| S-006 | No auth and no rate limit, unchanged by this run. | Whole app | Low | ADR-0004 | accepted |

No finding is critical, high, or medium. No credential, path traversal, or injection sink exists in the change.

## Risk register

| Risk | Status in code |
|------|----------------|
| R-001 a package needs its install script | Mitigated. A fresh scriptless install builds and passes the tests. |
| R-002 the Express 404 skips `nosniff` | Mitigated. The live probe of `/nothing` carried it. |
| R-003 the image changes its Node | Mitigated. The version step fails the job. |

## Overall risk

Low. The run removes a banner, bounds input, and stops install scripts.

## Top actions before production

- Add auth before any exposure beyond loopback (ADR-0004).
