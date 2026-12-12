# Test Coverage - version-separation-metrics

**Line coverage:** 100% (target 90% or more, enforced in CI)

**Test count:** 59 tests, all passing

## Test files

| Location | Level | Covers |
|----------|-------|--------|
| `test/measure.test.mjs` | unit | The comment filter, version names, file lists, each measure, and missing citations |
| `test/rank.test.mjs` | unit | Competition ranks, rank sums, the tie-break, and the table |
| `test/cli.test.mjs` | system | The CLI on the repo, as a module and as a process, its run time under 2 s, and a missing citation |
| `test/drift.test.mjs` | system | `--check` and `--write` on document copies, and the real document's sections |
| `test/workflow.test.mjs` | unit | The triggers, pins, runner, coverage gate, and drift step of the workflow |
