# Acceptance Evidence - 0000025-typescript-nestjs-security

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No package changes version. `npm audit --omit=dev` finds no runtime advisory |
| Semantic correctness | Pass. 5 of 5 acceptance criteria map to tests in `test/api/hardening.spec.ts`, `test/system/live-server.spec.ts`, and `test/unit/supply-chain.spec.ts` |
| Lint and typecheck | `tsc --noEmit` passes. The component declares no linter |
| Test, clean clone at `548c0a0` | 387 passed, 0 failed across seven components. NestJS line coverage 100% |
| Baseline | No baseline failures. No new failing suite |
| Build | `npm run build` builds `dist/`, and `node dist/main.js` serves both versions |
| Archetype gates | None installed, exit 0 |

Self-correction cycles: 0.

## Security

- Critical 0, high 0, medium 0, low 6. See `plan/current/security-report.md`.
- All 5 findings of backlog 0000018 end closed. S-002 was already fixed on `main`. ADR-0031 accepts the JSON path echo.

## Execution

- 5 of 5 criteria read `verified` against the built app and a fresh scriptless install. See `plan/current/verification-report.md`.
- NFR-001: the live server test kept its p95 assertion under 50 ms.
- No check reported a missing program.

## Docs edit pass

- Scope: the changed docs under `docs/` and `src/typescript-nestjs-versions/`.
- 1 cycle and 12 fixes. The main fix: the ADR and the contract now say only the `/api` 404 echoes the path as JSON.
- `prose-check.mjs check` and `docs-check.mjs check` exited 0.
