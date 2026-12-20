# Build report - 0000041-java-spring-improvement

**Run speed:** fast

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 122 | 0 |
| P1 Plan | 0 | primary | 1 | 64 | 0 |
| P2 Implement | 2 | primary | 12 | 727 | 2 |
| P3 Validate and Accept | 2 | primary | 13 | 785 | 1 |
| P4 Ship | 0 | primary | 0 | 24 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000041-java-spring-improvement

**Run speed:** fast

## Parallelism

- P0 and P1: no subagent. The baseline ran in the background beside the live probes.
- P2: U1 and U2 ran as 2 parallel subagents on private copies of the component, because Maven shares one `target` folder. U3 ran inline, and the agent drafted its docs while the subagents worked.
- P3: 2 parallel subagents, a security reviewer and the docs edit pass. The agent ran the live verification beside them.

## Self-corrections

- P2: the bad-name message named literal versions, which the metrics counted as a central reference. Avoidable. The row 25 lesson already warned against literal version names in non-version code.
- P3: an encoded or parameterised `/api` segment dropped the retirement headers. Partly avoidable. The brief asked the filter to read the raw path but named only the version segment.
- P3: some bad version package names escaped the name check. Avoidable. The brief listed `v01`, `v0`, `V2`, and `v2beta` but no case or Unicode variants of `versions`.

## Improvements

- P1: when a filter copies a router's match, list each path segment and whether the router decodes it.
- P1: for a name check, list case, Unicode digit, and top-level variants in the brief.
- P2: put the literal-version rule in the unit brief for any message in non-version code.

## Stops

- Stops: none.
- Rework: REQ-003 (U2): the bad-name message that named literal versions.
- Rework: REQ-001 (U1): the encoded `/api` segment from the P3 review.
- Rework: REQ-003 (U2): the bad version package names from the P3 review.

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
