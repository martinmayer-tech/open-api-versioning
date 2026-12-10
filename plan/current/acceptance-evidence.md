# Acceptance Evidence - 0000011-typescript-nestjs-sunset

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency |
| Semantic correctness | Pass. 6 of 6 acceptance criteria map to tests in `v1.spec.ts`, `v2.spec.ts`, `test/api/retirement.spec.ts`, and `test/unit/retirement.spec.ts` |
| Lint and typecheck | `tsc --noEmit` exit 0. The stack declares no linter |
| Test, clean clone at `f447ecb` | 238 passed, 0 failed across seven components. NestJS line coverage of `src/` 100% |
| Baseline | No baseline failures. No new failing suite |
| Build | `tsc -p tsconfig.build.json` and a `node dist/main.js` start pass |
| Archetype gates | None installed, exit 0 |

Self-correction cycles: 1 (`configure-app.ts` first imported `express` types, which the component does not declare. It now uses the Node `http` types).

## Security

- Critical 0, high 0, medium 0, low 8. See `plan/current/security-report.md`.
- The header values come from constants, so no request data reaches a header.
- Every path that Express routes to v1, upper-case paths included, carries both headers.

## Execution

- 6 of 6 criteria read `verified` against the built app on a live port. See `plan/current/verification-report.md`.
- REQ-002 AC-2 ran with a temporary `src/versions/v3` module in a scratch copy. No other file changed.
- NFR-001: the live server test kept its p95 assertion under 50 ms.
- No check reported a missing program.

## Docs edit pass

- Scope: 11 changed docs under `docs/` and `src/typescript-nestjs-versions/`.
- 2 cycles and 10 fixes. The main fix: the ADR-0023 context now names the filters that bypass an interceptor.
- `prose-check.mjs check` and `docs-check.mjs check` exited 0.
