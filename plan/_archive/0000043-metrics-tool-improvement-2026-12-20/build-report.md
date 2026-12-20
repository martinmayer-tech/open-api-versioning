# Build report - 0000043-metrics-tool-improvement

**Run speed:** fast

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 84 | 0 |
| P1 Plan | 0 | primary | 0 | 58 | 0 |
| P2 Implement | 2 | primary | 10 | 600 | 2 |
| P3 Validate and Accept | 2 | primary | 9 | 546 | 1 |
| P4 Ship | 0 | primary | 0 | 14 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000043-metrics-tool-improvement

**Run speed:** fast

## Parallelism

- P0 and P1: no subagent. The baseline ran in the background.
- P2: U1 and U2 ran as subagents in 2 batches, because U2 re-cited evidence that U1's validator checks. U3 ran inline.
- P3: 2 subagents, a security reviewer and the docs edit pass. The agent ran the live verification beside the reviewer.

## Self-corrections

- P2: the ship check found the API index and dependency graph not updated. Avoidable. The check runs on commits, so it ran only after the first docs commit.
- P2: the registry and dependency graph went over their word limits. Avoidable. A word count before each edit would have caught it.
- P3: a cited path whose symlink resolves outside the root passed the lexical check. Avoidable. The P1 risk list named symlinks in a walk but not in a cited path.
- P3: `--write` followed a symlinked document. Avoidable. The design assumed a real-path guard that the code never had.

## Improvements

- P1: name each symlink case for any tool that reads paths: the cited path, a middle folder, and the output file.
- P3: scope a clean clone to the changed components when the disk allowance is near its limit.

## Stops

- Stops: none.
- Rework: REQ-001 (U1): a cited path whose symlink resolves outside the root, from the P3 review.
- Rework: REQ-002 (U1): `--write` through a symlinked document, from the P3 review.

## Inherited failures

- Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 1 (REQ-001) | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | primary | 2 | 2 |
| content | inline | 1 | 0 |
