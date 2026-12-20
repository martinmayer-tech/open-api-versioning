# Interface Contract - version-separation-metrics

The component has no HTTP API. Its interface is one command.

| Command | Output | Exit |
|---------|--------|------|
| `node src/version-separation-metrics/cli.mjs` | The metrics table on standard output | 0, or 1 with a one-line error on standard error |
| `... --check` | Nothing when the document block matches. Otherwise the document and the stale line on standard error | 0 or 1 |
| `... --write` | Rewrites the text between `<!-- metrics:start -->` and `<!-- metrics:end -->` | 0, or 1 when a marker is missing |

Options: `--root <dir>` (default: the repo root), `--evidence <file>`, and `--doc <file>` (default: `docs/version-separation-comparison.md`).

The command exits 1 with one line and a usage line on standard error in these cases (ADR-0046):

- an unknown option, a positional argument, or an option with no value
- `--check` and `--write` together, which writes nothing
- an evidence entry with a missing field, overlapping source roots, or a line range outside its file
- a cited path that does not exist or resolves outside the repo root

Each error about the evidence names the entry id and the field. The walk skips every symlink. A cited path fails when its real path lies outside the repo root. `--write` exits 1 when the document is a symlink. The block markers match with LF or CRLF line endings.
