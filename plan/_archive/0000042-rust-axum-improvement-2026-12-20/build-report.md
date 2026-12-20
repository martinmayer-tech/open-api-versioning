# Build report - 0000042-rust-axum-improvement

**Run speed:** fast

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 4 | 240 | 0 |
| P1 Plan | 0 | primary | 1 | 85 | 0 |
| P2 Implement | 2 | primary | 10 | 643 | 2 |
| P3 Validate and Accept | 2 | primary | 11 | 680 | 1 |
| P4 Ship | 0 | primary | 0 | 12 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000042-rust-axum-improvement

**Run speed:** fast

## Parallelism

- P0 and P1: no subagent. The baseline ran in the background beside the live probes.
- P2: U1 and U2 ran as 2 parallel subagents. Each built a private copy of HEAD plus its own files, so neither built the other's unfinished edits. U3 ran inline, and the agent drafted its docs while the subagents worked.
- P3: 2 parallel subagents, a security reviewer and the docs edit pass. The agent ran the live verification beside them.

## Self-corrections

- P2: the ship check found the registry and dependency graph not updated. Avoidable. A `tail` pipe hid the check's exit code, so GREEN ran before the fix.
- P3: a client that never read its responses held a connection slot. Partly avoidable. The discovery notes covered slow requests but not slow readers.
- P3: the binary test could leave a child running. Avoidable. A drop guard belongs in every test that spawns a process.
- P3: the scratch folder path and the unquoted build error names. Avoidable. The brief named neither the symlink risk nor log forging.

## Improvements

- P1: list slow readers beside slow writers when a row touches connection limits.
- P2: never pipe a gating check into `tail` in an `&&` chain. Check its exit code first.
- P2: build parallel cargo or Maven units from HEAD plus their own files, as this run's helper did.

## Stops

- Stops: none.
- Rework: REQ-004 (U3): the registry and dependency graph from the ship check.
- Rework: REQ-003 (U1): the connection lifetime from the P3 review.
- Rework: REQ-003 (U1): the child process guard from the P3 review.
- Rework: REQ-002 (U2): the scratch folder path and quoted names from the P3 review.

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
| content | inline | 1 | 1 |
