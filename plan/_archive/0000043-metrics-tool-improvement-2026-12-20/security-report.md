# Security report (0000043)

A fresh-context subagent reviewed the diff of `src/version-separation-metrics` and its workflow. The agent fixed every Medium finding test-first in commit 08d26f7.

| Finding | Location | Severity | Mitigation |
|---------|----------|----------|------------|
| A cited path that is a symlink passed the lexical root check and was read outside the root | `measure.mjs` `validateCitedPaths` | Medium | Mitigated. The real path must sit inside the real repo root |
| A symlinked middle folder in a cited path let the walk count an outside tree | `measure.mjs` `validateCitedPaths` | Medium | Mitigated by the same real-path check |
| `--write` wrote through a symlinked document | `cli.mjs` `syncDocument` | Medium | Mitigated. `--write` exits 1 when the document is a symlink |
| A prototype id could inject Markdown into the table | `measure.mjs` `shapeProblems` | Low | Mitigated. The id must match `^[A-Za-z0-9._-]+$` |
| The cited path can change between the check and the read | `measure.mjs` | Low | Not mitigated. Inputs come from the repo, and the tool runs locally or in CI |
| Regex backtracking in the comment, version, test-file, and marker patterns | `measure.mjs`, `cli.mjs` | Low | Mitigated. Each runs in linear time on 200,000 characters |
| Credentials, dependencies, and data exposure | whole component | none | No credentials, no dependencies. Output holds counts only |
| CI workflow | `.github/workflows` metrics job | none | `contents: read`, checkout pinned to a full SHA, `persist-credentials: false`, `pull_request` trigger |

## Risk register

- The stale-fact risk stays open. `test/evidence.test.mjs` now checks each guard cite and each range.

## Overall risk

Low after the fixes. Exploiting the remaining Low item needs a malicious change to the repo itself.

## Top actions before production

- Keep `--check` as the only CI mode, so CI never writes.
