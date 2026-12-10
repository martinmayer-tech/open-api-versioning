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
