# Build report - 0000014-dotnet-aspnet-sunset

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 3 | 183 | 0 |
| P1 Plan | 0 | primary | 0 | 5 | 0 |
| P2 Implement | 0 | primary | 4 | 284 | 0 |
| P3 Validate and Accept | 1 | primary | 2 | 173 | 1 |
| P4 Ship | 0 | primary | 0 | 16 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000014-dotnet-aspnet-sunset

**Run speed:** standard

## Parallelism

- P0 and P1: no subagent. A scratch generator wrote the artifacts from the 0000011 shape with ASP.NET Core values.
- P2: no subagent. U1, U2, and U3 ran in order, because each needs the one before.
- P3: 1 subagent (docs edit pass). The clean clone suite ran beside it. The security review ran inline, because the change adds two static headers.

## Self-corrections

- `RetiringVersions` read the Api assembly twice, because `AppSetup` adds it as an application part again. The app returned 500 until the scan took distinct types. Avoidable: a check of the part list before the scan would have shown it.

## Improvements

- P1: read the app setup for duplicate application parts before a design scans types.
- P3: check a shared index page's word count before the edit, so a near-limit page gets its trim in P2.

## Stops

- Stops: none.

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
| code | inline | 2 | 0 |
| content | inline | 1 | 0 |
