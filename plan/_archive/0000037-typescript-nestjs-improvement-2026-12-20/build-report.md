# Build report - 0000037-typescript-nestjs-improvement

**Run speed:** fast

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 112 | 0 |
| P1 Plan | 0 | primary | 1 | 96 | 0 |
| P2 Implement | 3 | primary | 7 | 478 | 2 |
| P3 Validate and Accept | 2 | primary | 6 | 377 | 1 |
| P4 Ship | 0 | primary | 0 | 26 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000037-typescript-nestjs-improvement

**Run speed:** fast

## Parallelism

- P0 and P1: no subagent. The baseline ran in the background, and a scratch trial of the TS-09 override ran during P2.
- P2: U1 and U2 ran as 2 parallel subagents with disjoint files. U3 ran as a third subagent once both landed. U4 ran inline beside U3.
- P3: 2 parallel subagents, a security reviewer and the docs edit pass. The full suite ran in the background beside them.

## Self-corrections

- P2: `test/api/retirement.spec.ts` expected a bad `RETIREMENT` to pass in silence. Avoidable. The test impact scan named the loader tests but missed this file.
- P2: the loader message named `v1` and `v2`, which the metrics counted as a central reference. Avoidable. Run the metrics check inside the unit that edits wiring code.
- P3: the security review found the absolute-form target gap, the symlink and empty-folder gaps, and the module resolution mismatch. Partly avoidable. The FastAPI review had already raised absolute-form targets.

## Improvements

- P1: grep every test that plants a version folder when a loader rule changes.
- P2: run `cli.mjs --check` in each unit that edits a wiring file.
- P3: carry each finding from the previous row's security review into the next row's P1 checklist.

## Stops

- Stops: none.
- Rework: REQ-002 (U2): the retirement spec expected a silent pass.
- Rework: REQ-002 (U2): the loader message counted as a central reference.
- Rework: REQ-001 (U1): absolute-form target from the P3 review.
- Rework: REQ-002 (U2): symlinked and empty folders from the P3 review.

## Inherited failures

- Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 3 (REQ-002) | 2 | breach |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 1. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | primary | 3 | 4 |
| content | inline | 1 | 0 |
