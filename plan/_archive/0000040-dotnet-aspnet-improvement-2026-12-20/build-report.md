# Build report - 0000040-dotnet-aspnet-improvement

**Run speed:** fast

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 171 | 0 |
| P1 Plan | 0 | primary | 1 | 70 | 0 |
| P2 Implement | 2 | primary | 11 | 700 | 2 |
| P3 Validate and Accept | 2 | primary | 7 | 454 | 1 |
| P4 Ship | 0 | primary | 0 | 14 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000040-dotnet-aspnet-improvement

**Run speed:** fast

## Parallelism

- P0 and P1: no subagent. The baseline ran in the background beside the live probes.
- P2: U1 and U2 ran as 2 parallel subagents with disjoint files and separate build output. U3 ran inline, and the agent drafted its docs while the subagents worked.
- P3: 2 parallel subagents, a security reviewer and the docs edit pass. The agent ran the live verification beside them.

## Self-corrections

- P2: the metrics block went stale after U1 moved the wiring lines. Avoidable. Run `cli.mjs --check` in each unit that edits a wiring file, as the row 25 report advised.
- P3: the isolation scan missed a relative `V1.` qualifier. Partly avoidable. A reflection check cannot see a method body, and the brief asked for signatures and `Versions.VM` text only.
- P3: the namespace check skipped bare `Api.Versions` and versioned namespaces outside it. Avoidable. The brief named only `Api.Versions.` prefixes.

## Improvements

- P1: name every namespace shape that the versioning convention parses when a row adds a name check.
- P2: give each parallel .NET unit `UseArtifactsOutput` and `ArtifactsPath` properties, not `--artifacts-path`.
- P2: run the RED marker as soon as a new test fails, even at compile time. U1 ran it late.

## Stops

- Stops: none.
- Rework: REQ-001 (U3): the stale metrics block.
- Rework: REQ-003 (U2): the relative qualifier from the P3 review.
- Rework: REQ-001 (U1): the narrow namespace check from the P3 review.

## Inherited failures

- Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 2 (REQ-001) | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | primary | 2 | 2 |
| content | inline | 1 | 1 |
