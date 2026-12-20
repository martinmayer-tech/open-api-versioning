# Acceptance evidence (0000037)

## Checks

| Check | Result |
|-------|--------|
| Library audit | No avoided library. No package added. Two dev overrides pin patched `glob` and `minimatch` |
| Requirement coverage | 10 of 10 criteria map to named tests in `test/unit` and `test/api` |
| Lint and typecheck | `tsc --noEmit` exits 0 with `strict`, `noUnusedLocals`, `noUnusedParameters`, and `noImplicitReturns` |
| Tests | Full repo suite at P2: all eight suites passed. Clean clone of HEAD: NestJS 164 passed at 100% lines and branches, metrics 59 passed |
| Audit | `npm audit` reports 0, full and runtime |
| Metrics drift guard | `cli.mjs --check` exits 0 |
| Archetype gates | none installed |

Self-corrections: 4. Each has a Rework line in the build log:
- the retirement spec that expected a silent pass
- the loader message that counted as a central reference
- the absolute-form target
- the symlinked and empty folders

## Security

No critical or high finding. The fresh-context review rated the overall risk low. The agent fixed four low or informational items test-first:
- `src/configure-app.ts` refuses an absolute-form target.
- `src/versions/load-version-modules.ts` stops start-up on a symbolic link, an unresolvable module, or an empty folder.

Accepted items:
- module side effects before the export check (S-005)
- the console stack trace (S-006)
- the JSON input echoes (S-007)
- the parser 400s that Node sends itself (S-008)

## Execution

- A built copy served `curl` on 127.0.0.1.
  - Foreign hosts got 400 `HOST_NOT_ALLOWED` with `nosniff`, `Deprecation`, and `Sunset`. Loopback hosts got 200.
  - Two `Host` headers over a raw socket got 400. So did an absolute-form target.
- Planted folders stopped start-up with an error that names the folder: `v01`, an empty `v3`, a `v3` with no class, and a symlinked `v9`.
- `PORT=abc` printed the `PORT` message and exited with 1.
- No criterion is `not-verifiable`. See `verification-report.md` for each one.

## Search evidence

No report named a missing program. node, npm, npx, curl, and nc all ran.

## Docs edit pass

A fresh-context subagent reviewed 15 changed files in 2 cycles. It fixed two misplaced README sentences, an ambiguous host sentence, the spec's 400 wording, two tense errors, and one idiom. `prose-check.mjs` exited 0.

## Deviations

- The loud loader adds wiring lines. NestJS moves from second to a three-way tie for second on 14, and row 31 counts the new guard.
- The decisions index word limit rises from 250 to 400, because the index grows with each ADR (ADR-0041).
- `ParseUserIdPipe` casts the `ParseIntPipe` result to `number`. Nest 12 types it as possibly null, but the pipe throws first.
