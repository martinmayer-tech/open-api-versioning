# Build report - 0000039-php-laravel-improvement

**Run speed:** fast

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 82 | 0 |
| P1 Plan | 0 | primary | 1 | 80 | 0 |
| P2 Implement | 2 | primary | 10 | 619 | 1 |
| P3 Validate and Accept | 3 | primary | 6 | 397 | 2 |
| P4 Ship | 0 | primary | 0 | 11 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000039-php-laravel-improvement

**Run speed:** fast

## Parallelism

- P0 and P1: no subagent. The baseline ran in the background.
- P2: U1 ran inline first, because every later unit tests against the updated `vendor/`. U2 and U3 then ran as 2 parallel subagents. U4 ran inline.
- P3: 2 parallel subagents, a security reviewer and the docs edit pass. A third subagent ran the U5 security rework.

## Self-corrections

- P2: the metrics drift guard failed after the bootstrap lost one wiring line. Not avoidable. The guard exists to catch this.
- P3: the security review found open framework CORS and three host rule gaps. Avoidable. P1 put CORS out of scope, although the host rule only works with CORS closed.
- P2: one U2 test run hung, as it started a real server mid-way through the U3 seam change. Avoidable. Parallel units should not edit and run the same test file set.

## Improvements

- P1: when a requirement blocks a browser attack, list every browser path to the same data, CORS included.
- P2: give parallel units disjoint test files, or have each unit run only its own tests until the batch ends.

## Stops

- Stops: none.
- Rework: REQ-003 (U2): the metrics block drifted by one line.
- Rework: REQ-003 (U5): the P3 security review fixes.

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
| code | primary | 3 | 1 |
| content | inline | 2 | 0 |
| unclassified | unclassified | 0 | 1 |
