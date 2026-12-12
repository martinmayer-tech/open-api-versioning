# Security Report - 0000031-version-separation-comparison

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|-----------|
| S-001 | `--root`, `--evidence`, and `--doc` take any path, and `--write` overwrites the named document | `src/version-separation-metrics/cli.mjs:69` | Low | The developer who runs the CLI chooses each path. `--write` replaces only the text between the markers, and it exits 1 when they are missing. No network or CI input reaches these flags |
| S-002 | `evidence.json` paths could point outside the repo, such as `../` | `src/version-separation-metrics/measure.mjs` | Low | The tool only reads the cited files and prints counts, never their contents. Review covers the manifest. Not mitigated in code |
| S-003 | The version-name and comment patterns run on every source line | `src/version-separation-metrics/measure.mjs:6-9` | Low | Each pattern is linear, with no nested quantifier, so a long line cannot cause catastrophic backtracking |

## Coverage of the review areas

- Injection points: the tool builds no query, shell command, or template. It runs no child process and calls no `eval`. The Markdown table prints only ids from `evidence.json` and integers.
- Credential handling: the tool reads no secret, token, or environment value. The workflow sets `persist-credentials: false`.
- Path traversal: S-001 and S-002.
- Dependency risk: no npm package. The workflow pins `actions/checkout` by commit and grants `contents: read` only.
- Data exposure: the CLI prints counts and file paths only. It opens no port.

## Risk register cross-check

| Risk | Status |
|------|--------|
| R-001 stale manual fact | Open by design. The document lists each manual fact with its citation |
| R-002 one criterion dominates | Mitigated. The table shows each rank |
| R-003 comment filter limits | Mitigated for `#[` attributes by the REQ-001 rework. Block comment bodies stay a stated limit |
| R-004 unrelated PR fails `--check` | Mitigated. The message names the document and the fix |

## Overall risk

Low. No critical or high finding. Before production use: none, as the tool is a local and CI check.
