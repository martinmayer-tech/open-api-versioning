# Build report - 0000035-code-review-sweep

**Run speed:** fast

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 8 | primary | 2 | 150 | 1 |
| P1 Plan | 0 | primary | 1 | 84 | 0 |
| P2 Implement | 9 | primary | 6 | 368 | 3 |
| P3 Validate and Accept | 2 | primary | 4 | 269 | 1 |
| P4 Ship | 0 | primary | 0 | 18 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000035-code-review-sweep

**Run speed:** fast

## Parallelism

- P0: 8 review subagents in one parallel batch, one per component. The baseline suite ran in the background beside them.
- P1: no subagent. The plan set ran inline while the reviews ran.
- P2: 8 prose rewrite subagents, dispatched as each review landed. Every unit ran inline.
- P3: 2 subagents in one batch, a finding verifier and the docs edit pass.

## Self-corrections

- None counted. The docs edit pass corrected three facts in ADR-0038 and the baseline doc, inside its own loop. Avoidable: the P1 ADR claimed only the metrics tool gates coverage, without a search of the workflows.
- P4: the design paths omitted `product.yml`, so a hook blocked the version commit. Avoidable: list `product.yml` in every design that ships a version.

## Improvements

- P1: search the CI workflows before an ADR states what CI does.
- P2: ask review subagents to write in the house prose style, so their reports need no rewrite pass.

## Stops

- Stops: none.
- Rework: none.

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
| content | inline | 3 | 0 |
