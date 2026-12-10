# Build report - 0000003-go-versions

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 106 | 0 |
| P1 Plan | 0 | primary | 1 | 87 | 0 |
| P2 Implement | 2 | primary | 4 | 287 | 2 |
| P3 Validate and Accept | 2 | primary | 3 | 202 | 1 |
| P4 Ship | 0 | primary | 0 | 33 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000003-go-versions

**Run speed:** standard

## Parallelism

- P0 and P1: no subagent. `p0-draft.mjs` drafted the artifacts from run 0000002, and the agent rewrote them for Go.
- P2: 2 subagents in 2 batches. U4 (CI job) ran beside the inline U2 and U3. U5 (docs) ran beside the inline U6.
- P3: 2 subagents in 1 batch (security review, docs edit pass).
- Sequential: U1 ran alone, because every later unit imports the registry and the users core.

## Self-corrections

- P2 U1: the generator test expected numeric import order, but `gofmt` sorts lexically. Avoidable with a `gofmt` check of the expected output.
- P3: tests lacked req-ID tags, and the system test lacked the v2 bad-id case. Avoidable with tags written in P2.
- P3: the security review asked for server timeouts. The agent added `ReadHeaderTimeout`. Avoidable with an `http.Server` in the first draft.

## Improvements

- P2: tag each test with `Covers REQ-nnn AC-n` when it lands.
- P2: tell the CI subagent to pin the latest major of each action. It chose `setup-go` v5 while v6.5.0 existed.
- P3: tell the security subagent to read line numbers with `grep -n`. Most of its first cites were wrong.

## Stops

- Stops: none.
- Rework: REQ-003 (U1): `gofmt` import order. Cause: the test assumed numeric order.
- Rework: REQ-002 (U6): missing v2 bad-id case and req-ID tags. Cause: P2 wrote tests without the tags.

## Inherited failures

- Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 0 | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | inline | 3 | 0 |
| config | cheaper | 1 | 0 |
| docs | primary | 1 | 0 |
| test | inline | 1 | 0 |
