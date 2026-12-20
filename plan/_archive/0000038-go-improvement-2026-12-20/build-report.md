# Build report - 0000038-go-improvement

**Run speed:** fast

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 87 | 0 |
| P1 Plan | 0 | primary | 0 | 56 | 0 |
| P2 Implement | 2 | primary | 7 | 427 | 2 |
| P3 Validate and Accept | 2 | primary | 6 | 405 | 1 |
| P4 Ship | 0 | primary | 0 | 14 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000038-go-improvement

**Run speed:** fast

## Parallelism

- P0 and P1: no subagent. The baseline ran in the background.
- P2: U1 and U2 ran as 2 parallel subagents with disjoint files. U3 ran inline, and the agent drafted its docs while the subagents worked.
- P3: 2 parallel subagents, a security reviewer and the docs edit pass. The agent ran the live verification beside them.

## Self-corrections

- P3: the `genversions` error repeated its prefix. Avoidable. A CLI run in U2 would have shown it.
- P3: `OPTIONS *` skipped the host rule. Partly avoidable. The P1 checklist named absolute-form and duplicate `Host` cases but not the global `OPTIONS` reply.
- P3: a dot segment carried v1 headers onto a redirect to v2. Avoidable. U1 moved the retirement headers outside the mux, which matched the raw path.
- P3: the `Retire` panic named the old rule. Avoidable. A grep for the old pattern in U2 would have found it.

## Improvements

- P1: add `OPTIONS *` and dot-segment redirects to the host and path checklist for rows 28 to 30.
- P2: grep for the old pattern text when a unit changes a validation rule.
- P3: the docs pass caught a wrong count of timeouts. Have U3 cite each value from the code.

## Stops

- Stops: none.
- Rework: REQ-003 (U2): the repeated `genversions` prefix.
- Rework: REQ-001 (U1): `OPTIONS *` and the dot-segment redirect from the P3 review.
- Rework: REQ-003 (U2): the old rule in the `Retire` panic.

## Inherited failures

- Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 2 (REQ-003) | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | primary | 2 | 3 |
| content | inline | 1 | 0 |
