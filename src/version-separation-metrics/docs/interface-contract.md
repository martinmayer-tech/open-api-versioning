# Interface Contract - version-separation-metrics

The component has no HTTP API. Its interface is one command.

| Command | Output | Exit |
|---------|--------|------|
| `node src/version-separation-metrics/cli.mjs` | The metrics table on standard output | 0, or 1 with the missing path on standard error |
| `... --check` | Nothing when the document block matches. Otherwise the document and the stale line on standard error | 0 or 1 |
| `... --write` | Rewrites the text between `<!-- metrics:start -->` and `<!-- metrics:end -->` | 0, or 1 when a marker is missing |

Options: `--root <dir>` (default: the repo root), `--evidence <file>`, and `--doc <file>` (default: `docs/version-separation-comparison.md`).
