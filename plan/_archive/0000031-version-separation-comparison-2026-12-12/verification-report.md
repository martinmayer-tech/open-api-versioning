# Verification Report - 0000031-version-separation-comparison

## What ran

- The agent ran `node src/version-separation-metrics/cli.mjs` from the repo root at commit `c1402f1`, with and without `--check`.
- It ran the CLI on a manifest copy that cites a missing file, in the session scratchpad.
- It ran `--check` and `--write` on scratchpad copies of the document: one with a changed number and one with no markers.
- It ranked two synthetic rows with equal totals through `rank.mjs`.
- It parsed the workflow with PyYAML and listed its triggers and steps.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | Run the CLI on the repo | verified | Exit 0 with 7 data rows |
| REQ-001 AC-2 | The unit tests on fixture trees | verified | 34 measure tests pass, comments and `#[` attributes included |
| REQ-001 AC-3 | Run the CLI on a manifest that cites `src/nope/missing.cs` | verified | Exit 1. Standard error named the path |
| REQ-002 AC-1 | Sum the ranks of the FastAPI row by hand | verified | 1+1+4+1+1+2 = 10, as the table shows |
| REQ-002 AC-2 | Rank two rows with total 7 each | verified | The row with fewer add-a-version steps came first |
| REQ-002 AC-3 | Read the document headings | verified | `Ranking`, `Recommendation`, `Limits of the method`, and one heading per criterion |
| REQ-003 AC-1 | `--check` on a copy with 46 in place of 47 | verified | Exit 1. The message named the copy and the stale line |
| REQ-003 AC-2 | `--write` then `--check` on that copy | verified | Both exit 0. The copy then matched the repo document byte for byte |
| REQ-003 AC-3 | Parse the workflow | verified | Triggers `pull_request` and `push`. Steps: pinned checkout, the Node check, the coverage run, and `--check`. The CI run on the PR confirms the job |

## Other observations

- A document with no markers makes `--check` exit 1 with a named message.

## NFR

- NFR-001: the CLI ran on the repo in 0.04 s, under the 2 s target. `test/cli.test.mjs` asserts the limit.
- NFR-002: line coverage is 100% for the three modules. CI enforces 90%.
