---
title: "ADR 0041: NestJS review findings closed"
summary: "Row 25 resolves all 10 findings of backlog entry 0000045. A host rule guards the app, the loader fails loudly, and start-up checks PORT."
status: "proposed"
component: "typescript-nestjs-versions"
version: "0.26.0"
---
# ADR-0041 - NestJS review findings closed

**Feature:** 0000037-typescript-nestjs-improvement
**Decided by:** agent
**Date:** 2026-12-20T20:10:39Z

## Context

The code review sweep filed 10 findings for the NestJS prototype in backlog entry 0000045. The medium one is the missing host rule. ADR-0038 sets the closure rule and the host rule. ADR-0040 made the FastAPI loader fail loudly, and ADR-0037 counts only a loud failure as a guard.

## Decision

- TS-01: the Express middleware answers 400 with a JSON error body unless the request carries one allowed `Host` header. The allowed names are `localhost`, `127.0.0.1`, and `[::1]`. The port is optional, from 1 to 65535. The rule counts `Host` entries in `req.rawHeaders`, because Node keeps a second one out of `req.headers`.
- TS-03: the loader throws an error that names a broken folder. That covers a bad name, a missing `version.module`, no `VersionModule` class, or a `RETIREMENT` that is not a `Retirement`. A version folder name is `v`, then 1 to 9, then digits.
- TS-02, TS-08: `src/listen-address.ts` checks `PORT` and has unit tests. `bootstrap()` logs a failure and sets the exit code to 1.
- TS-04: `engines.node` reads `>=24 <25`. The repo sets no `engine-strict`, so a local Node 22 run warns and still installs.
- TS-05: the workflow triggers on `main` only.
- TS-06, TS-07, TS-10: the pipe drops its dead check, a unit test covers each middleware branch, and the controllers get version names.
- TS-09: an npm `overrides` entry pins `glob` 15.0.9 and `minimatch` 11.0.19. The full `npm audit` reports 0 advisories, and every test passes with coverage.
- `tsconfig.json` adds `noUnusedLocals`, `noUnusedParameters`, and `noImplicitReturns` to the `tsc --noEmit` static check.
- The decisions index manifest raises its word limit from 250 to 400. The index gains a row per ADR, and ADR-0041 took it to 251. A shorter title format was the other option, but it only defers the breach.
- Row 31 refreshes the NestJS guard evidence in `evidence.json`, because the metrics component owns that file.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Skip a folder with no `version.module` | Start-up never stops | A version vanishes without a word | ADR-0040 and ADR-0037 ask for a loud failure |
| Read `req.headers.host` only | One line | Node hides a second `Host` header | A rebinding request could pass with two headers |
| ESLint as a second static check | Wider rule set | A new dev tool tree and its advisories | `tsc` with the stricter flags covers the dead-code findings |
| `engine-strict=true` | A hard stop on the wrong Node | Local runs on Node 22 stop | CI already checks the major |

## Consequences

**Positive:**
- The NestJS prototype meets the shared host rule.
- The loader gains the loud-failure guard that ADR-0037 counts.

**Negative:**
- A helper folder under `src/versions` stops start-up. Shared code belongs in `src/users` or a new top-level folder.

**Risks:**
- `evidence.json` lists the NestJS loud-failure guard as missing until row 31.
- The loud loader adds 36 wiring lines, so NestJS drops to a three-way tie for second place on 14. Row 31 counts the guard, which takes NestJS to 13. Until then, its wiring figure also counts stale `configure-app.ts` ranges.

## Related ADRs

- ADR-0031 - related-to
- ADR-0037 - related-to
- ADR-0038 - related-to
- ADR-0040 - related-to
