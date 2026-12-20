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
