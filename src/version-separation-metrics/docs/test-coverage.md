# Test Coverage - version-separation-metrics

**Line coverage:** 100% (target 90% or more, enforced in CI)

**Test count:** 157 tests, all passing

**Branch coverage:** 98.46%

## Test files

| Location | Level | Covers |
|----------|-------|--------|
| `test/measure.test.mjs` | unit | The comment filter, version names, file lists, each measure, and missing citations |
| `test/rank.test.mjs` | unit | Competition ranks, rank sums, the tie-break, and the table |
| `test/cli.test.mjs` | system | The CLI on the repo, as a module and as a process, and a missing citation |
| `test/drift.test.mjs` | system | `--check` and `--write` on document copies, and the real document's sections |
| `test/safe-measurement.test.mjs` | unit | Path normalising, symlinks, outside paths, linked cited paths, and the entry validator |
| `test/cli-args.test.mjs` | system | Unknown flags, `--check --write`, CRLF markers, and a symlinked document |
| `test/timing.test.mjs` | system | The CLI run time under 10 s |
| `test/evidence.test.mjs` | unit | Guard citations and line ranges in bounds for each prototype |
| `test/workflow.test.mjs` | unit | The triggers, pins, runner, coverage gate, and drift step of the workflow |
