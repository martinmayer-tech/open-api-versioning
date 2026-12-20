---
title: "Backlog Entry: 0000051 - Version separation metrics review findings"
summary: "Verified engineering, coverage, and security findings for Version separation metrics, for pickup by roadmap row 31."
status: "open"
priority: "medium"
theme: "code-improvement"
---
# Backlog Entry: 0000051 - Version separation metrics review findings

**Source feature:** 0000035-code-review-sweep

**Source phase:** P2

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-20

---

## Problem

The code review sweep found the issues below in `src/version-separation-metrics/`. Each row quotes its evidence.

### Summary
- Measured line coverage: 100% lines, 98.25% branches, 99.35% functions (all files), via `node --test --experimental-test-coverage src/version-separation-metrics/test/*.test.mjs` from the repo root on Node v22.23.5. Source files: cli.mjs 100/96.30/88.89, measure.mjs 100/100/100, rank.mjs 100/100/100. The uncovered cli.mjs function is the process stream wiring in the main guard (cli.mjs:116-117), which runs only in the spawned child.
- Tests: 59 pass / 0 fail (same command).
- Dependency audit: not applicable. The component has no package.json and no npm dependency (only `node:` built-ins).
- Findings: high 0, medium 3, low 7, info 2.

All probes ran against fixtures in the scratchpad (`/tmp/claude-0/s/572534827729/scratchpad/vsm`) with `--root`/`--evidence`/`--doc`. The probes changed nothing in the repo.

### Findings
| ID | Severity | Category | Location (file:line) | Finding | Evidence | Suggested fix |
|----|----------|----------|----------------------|---------|----------|---------------|
| VSM-01 | medium | engineering | src/version-separation-metrics/measure.mjs:75-77, 117-121 | A version folder cited with a trailing slash silently breaks the version-folder exclusion and the retirement check. `path.join` keeps the trailing `/`, so `isInside` tests `startsWith('p/v1//')` and never matches. v1 files then count as central refs, and `retirementOutside` flips from 0 to 1. Nothing validates or normalises the manifest paths, so one character in evidence.json changes the ranking with no error. | `return file === folder \|\| file.startsWith(folder + path.sep);`. The same fixture with `"v1":"p/v1"` vs `"v1":"p/v1/"` gave `base` Central refs 3, Retirement 0, and `slash` Central refs 4, Retirement 1 (rank sum 7 vs 11). | Normalise each cited path once (`path.resolve(repoRoot, rel)`, which drops a trailing separator) before comparing. Add a test with a trailing-slash folder. |
| VSM-02 | medium | security | src/version-separation-metrics/measure.mjs:61-73, 117 | The file walk follows symlinked files but skips symlinked folders, and cited paths can escape the repo root. `Dirent.isDirectory()` is false for a symlink, so a linked folder is dropped. A linked `*.ts` file passes the extension check and `readFileSync` follows it to any target, including one outside the repo. `repoPath` is a bare `path.join(repoRoot, rel)` with no containment check, so `../outside` in evidence.json reads files outside `--root`. The tool only prints line counts, so the leak is small. But a PR that edits evidence.json or adds a symlink can pull outside files into the CI-checked numbers, or crash the run. | Fixture: `p/lib/link.ts -> ../../../outside/secret.ts` raised `base` Central refs from 1 to 3. `p/linkdir -> ../../outside` (same target folder) added 0. An entry with `sourceRoots:["../outside"]` measured `outside/secret.ts` (Central refs 2) with exit 0. | Use `fs.lstatSync`/`entry.isSymbolicLink()` and choose one rule (skip all symlinks, or resolve with `fs.realpathSync` and require the real path to stay under the real repo root). Reject cited paths whose resolved path is not inside `repoRoot`. Add tests for both. |
| VSM-03 | medium | engineering | src/version-separation-metrics/cli.mjs:87-97 | `parseArgs` runs outside the `try`, so an unknown option, a positional argument, or a missing option value crashes with an uncaught `TypeError` and a Node stack trace. That breaks the interface contract ("0, or 1 with the missing path on standard error"). The exit code is still 1, so CI is safe, but the message is a raw trace. | `node cli.mjs --bogus` printed `node:internal/util/parse_args/parse_args:102 throw new ERR_PARSE_ARGS_UNKNOWN_OPTION(` and `TypeError [ERR_PARSE_ARGS_UNKNOWN_OPTION]: Unknown option '--bogus'` (exit 1). `cli.mjs extra` printed `ERR_PARSE_ARGS_UNEXPECTED_POSITIONAL`. `cli.mjs --root` printed `ERR_PARSE_ARGS_INVALID_OPTION_VALUE`. | Move `parseArgs` inside the try, or wrap it, and print `error.message` plus a one-line usage. Add a test for an unknown flag. |
| VSM-04 | low | engineering | src/version-separation-metrics/measure.mjs:6 | `COMMENT_START` counts some code lines as comments. `#(?!\[)` excludes `#[` but not Rust's inner attribute `#![...]`. A leading `*` (deref assignment in Rust/Go) and `--` (C-family pre-decrement) also count as comments. This has a real effect: wiring file `src/rust-axum-versions/build/discover.rs:3` `#![allow(dead_code)]` is not counted, so rust-axum-versions Wiring lines reads 150 instead of 151. Its rank (6) does not change. | `isCommentLine('#![allow(dead_code)]') === true`, `isCommentLine('    *ptr = 5;') === true`, `isCommentLine('    --count;') === true` | Change the hash alternative to `#(?!!?\[)`. Anchor `*` to `\*(\s\|/\|$)` (a block-comment continuation). Drop `--`, which no CODE_EXTENSIONS language uses for comments. Add test cases. Note the one-line change to the rust figure in the document. |
| VSM-05 | low | engineering | src/version-separation-metrics/measure.mjs:93-99, 116-124; cli.mjs:21-22 | Nothing validates the manifest shape. A missing field gives an unhelpful message that names neither the prototype nor the field. Overlapping `sourceRoots` are counted twice. Inverted or out-of-range `lines` ranges are accepted silently. | `{}` gives `Cannot read properties of undefined (reading 'map')`. An entry with only `id` and `root` gives `entry.sourceRoots is not iterable`. `sourceRoots:["p","p/lib"]` gave Central refs 6 against 3 for `["p"]`. `lines:[[5,2]]` was accepted and counted 0. | Add a small validator in `loadEvidence`/`measurePrototype` that names the entry id and the field. Reject overlapping source roots (or de-duplicate files with a Set). Require `1 <= from <= to <= lineCount`. |
| VSM-06 | low | engineering | src/version-separation-metrics/measure.mjs:68, 129 | A dangling symlink with a code extension aborts the whole run with a bare ENOENT. The message does not name the prototype, and it is not the "cited path does not exist" message. | Before the link was fixed, the probe printed `ENOENT: no such file or directory, open '.../repo/p/lib/link.ts'` and exited 1. | This is covered by the symlink rule in VSM-02. Also catch read errors per prototype and prefix the entry id. |
| VSM-07 | low | engineering | src/version-separation-metrics/cli.mjs:67-70, 101-105 | `--check --write` together silently writes. A caller who adds `--check` expecting a read-only run gets the document rewritten and exit 0. The interface contract does not define the combination. | `node cli.mjs --check --write --doc <copy>` gave `check+write exit=0`, and the copy was rewritten. | Reject the combination with exit 1 and a message, or document which one wins. Add a test. |
| VSM-08 | low | engineering | src/version-separation-metrics/cli.mjs:11, 31-35 | `MARKER_START` includes `\n`, so a document checked out with CRLF line endings fails `--check`/`--write` with "no ... block", even when the block is current. The repo has no `eol=lf` rule for `docs/*.md` (`.gitattributes` covers only the hook scripts). | `--check` on a CRLF copy of the real document gave `crlf.md: no <!-- metrics:start --> ... <!-- metrics:end --> block`, exit 1. | Match the marker without the newline and handle `\r?\n`, or add `docs/version-separation-comparison.md text eol=lf` to .gitattributes. |
| VSM-09 | low | engineering | src/version-separation-metrics/cli.mjs:112 | The direct-run guard compares `path.resolve(process.argv[1])` with the module's real path. Node resolves symlinks for the main module, so running the CLI through a symlink prints nothing and exits 0. That is a false pass for `--check`. | Running `node <scratch>/cli-link.mjs` (a symlink to cli.mjs) gave 0 output lines and exit 0. | Compare `fs.realpathSync(process.argv[1])` with `fileURLToPath(import.meta.url)`. |
| VSM-10 | low | security | .github/workflows/version-separation-metrics.yml:38-43 | The Node toolchain is pinned more loosely than the ADR-0029 baseline and the accepted ADR-0031 pattern. The step accepts any major >= 22, while the comment says the image ships Node 24, and the nestjs workflow fails unless the major is exactly 24. A runner image update to Node 26 would pass unnoticed. | `test "$major" -ge 22` vs typescript-nestjs-versions.yml:40 `if (process.versions.node.split('.')[0] !== '24') process.exit(1)` | Assert the exact major that the pinned image ships (24), as ADR-0031 does, or record the looser floor in ADR-0037 as an accepted deviation. Update workflow.test.mjs:142 to match. |
| VSM-11 | info | coverage | src/version-separation-metrics/test/measure.test.mjs, test/cli.test.mjs | Coverage is 100% by line, but the tests leave the edge behaviours behind VSM-01 to VSM-09 untested: symlinks, trailing-slash or `..` cited paths, overlapping roots, malformed manifest, unknown CLI flags, `--check --write`, CRLF markers, `#![` lines. The repo-wide test (measure.test.mjs:306) asserts only non-negative integers per prototype. The exact figures are guarded only through the drift check (drift.test.mjs:102). | `grep -n "symlink\|\.\./\|trailing\|Unknown" test/*.mjs` returns nothing. | Add one focused test for each fix above. |
| VSM-12 | info | coverage | src/version-separation-metrics/test/cli.test.mjs:46-56 | A wall-clock assertion inside a unit test (`elapsed < 2000`) can fail on a slow or busy runner for reasons unrelated to the code. Unverified whether it has flaked in CI. | `assert.ok(elapsed < 2000, \`main took ${elapsed} ms, limit 2000 ms\`);` | Move the timing check to a separate, clearly labelled test with headroom, or drop it in favour of the 5-minute job timeout. |

### Not findings
- No credentials found in the component or its workflow.
- Workflow: `permissions: contents: read`. The workflow pins checkout by full SHA with a release comment. It sets `persist-credentials: false`. No `${{ github.event.* }}` or other untrusted input appears in `run:` steps. The job has a timeout. The workflow never cancels main runs. It enforces the 90% line-coverage gate. `branches: [main, master]` with cancel exempting only main matches every other workflow in the repo.
- No dependency or supply chain surface: no package.json or lockfile, only `node:` built-ins (ADR-0037).
- The tool writes only with `--write`, and only the doc file. It writes no prototype file (data-contract invariant holds).
- `competitionRanks`, the rank-sum tie-break (`compareRanked`), and `renderBlock` are correct and fully tested. `rankPrototypes` does not mutate its input.
- `VERSION_NAME` (`\b[vV]\d+\b`) misses glued identifiers such as `UsersV2Controller` or `v1_routes`. A scan of every central file in the seven prototypes found none outside the version folders. This matches the documented intent ("whole word or path segment"). It has no current effect.
- Python multi-line docstring bodies counting as code (e.g. src/python-fastapi-versions/app/launcher.py:1-4) is a known limit. ADR-0037 Consequences and docs/risk.md R-002 accept it.
- `locateBlock` handles a missing start marker, a missing end marker, and an end marker before the start marker. Each case returns exit 1 and names the document.
- Relative `--doc`/`--evidence`/`--root` all resolve against the cwd. The default doc resolves under `--root`, as documented.
- Symlink loops cannot cause infinite recursion, because symlinked folders are never descended (see VSM-02 for the inconsistency).
- README and docs/interface-contract.md match the CLI flags and exit codes, apart from VSM-03. docs/test-coverage.md (59 tests, 100% lines) matches the measured run.
- `npm audit` and similar: not applicable (no dependencies).

### Follow-up from row 24

- Row 24 (ADR-0040) makes FastAPI start-up fail on a misnamed version package. Refresh the FastAPI guard evidence in `evidence.json`, so the comparison counts the loud-failure guard.
- Re-cite the FastAPI `wiringFiles` ranges. ADR-0040 moved code in `app/main.py` and put the header wiring in `app/security.py`. Point the isolation guard at `tests/api/test_isolation.py`.

### Follow-up from row 25

- Row 25 (ADR-0041) makes the NestJS loader fail on a misnamed or broken version folder. Point the NestJS `badName` guard at `test/unit/load-version-modules.spec.ts`.
- Re-cite the NestJS `configure-app.ts` ranges. The host rule moved the header lines, and `src/host-rule.ts` holds no version wiring.

### Follow-up from row 26

- Row 26 (ADR-0042) adds `src/go-versions/internal/versions/isolation_test.go`. Point the Go isolation guard at it.
- Point the Go `badName` guard at the name table in `internal/versions/registry_test.go`.
- Re-cite the Go `internal/app/app.go` ranges. The host rule moved the wiring lines.

### Follow-up from row 28

- Row 28 (ADR-0043) adds `Api.Tests/IsolationTests.cs` and a start-up bad-name check in ASP.NET Core. Point both guards at their tests.
- Re-cite the `Api/AppSetup.cs` ranges. The start-up checks and the host rule moved the wiring lines.

### Follow-up from row 29

- Row 29 (ADR-0044) adds `src/test/java/apiversions/IsolationTest.java` and a bad-name check in Spring Boot. Point both guards at their tests.
- Re-cite the Spring Boot filter ranges. The safe-path and host changes moved the wiring lines.

### Follow-up from row 30

- Row 30 (ADR-0045) moves the axum isolation test to `tests/isolation.rs`. Point the axum isolation guard at it.
- Point the axum `badName` guard at the `check` tests in `tests/discovery_safety.rs`. `build.rs` now fails the build on a misnamed file.
- Re-cite the axum `src/app.rs` and `build/discover.rs` ranges. The host rule and the build check moved the wiring lines.

## Suggested Action

Roadmap row 31 (`0000043-metrics-tool-improvement`) picks up this entry. Check each finding again on `main`. Fix it test-first, or accept it in the row ADR under ADR-0038.

## Why Deferred

ADR-0038 gives each component its own row. This row reviews and does not fix.
