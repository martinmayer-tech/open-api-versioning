# version-separation-metrics

This tool measures how each of the seven prototypes separates major API versions. It ranks them and keeps the table in `docs/version-separation-comparison.md` current (ADR-0037).

## Run

The tool needs Node.js 22 or later. It has no install step and no dependency.

```sh
node src/version-separation-metrics/cli.mjs           # print the metrics block
node src/version-separation-metrics/cli.mjs --check   # exit 1 when the document block is stale
node src/version-separation-metrics/cli.mjs --write   # rewrite the document block
node --test src/version-separation-metrics/test/*.test.mjs
```

The CLI takes at most one flag. An unknown flag, or `--check` with `--write`, prints one error line and the usage, then exits 1. The block markers match with LF or CRLF line endings.

## Safe measurement

- `measure.mjs` checks each entry in `evidence.json` before it measures and names the first bad field.
- It resolves every cited path and rejects a path outside the repo root.
- It rejects a cited path whose symlinks resolve outside the repo root.
- The walk skips symlinks, so a link can't pull outside files into a count.
- `--write` refuses a document that is a symlink.
- Each prototype id may hold only letters, digits, dots, hyphens, and underscores.

## Files

| File | Role |
|------|------|
| `evidence.json` | The cited facts for each prototype: version folders, wiring files, add-a-version steps, and guard tests |
| `measure.mjs` | The six measures for one prototype |
| `rank.mjs` | Rank sums, the tie-break, and the Markdown table |
| `cli.mjs` | The command line, `--check`, and `--write` |

## Update the evidence

When a prototype changes how it finds or retires versions, update its entry in `evidence.json`. Cite a repo path for each fact. Then run `--write` and commit the document with the change.
