# Build report - 0000028-dotnet-aspnet-security

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 103 | 0 |
| P1 Plan | 0 | primary | 1 | 68 | 0 |
| P2 Implement | 0 | primary | 5 | 308 | 0 |
| P3 Validate and Accept | 1 | primary | 0 | 44 | 1 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000028-dotnet-aspnet-security

**Run speed:** standard

## Parallelism

- P0 and P1: no subagent. The baseline suite ran in the background beside them.
- P2: no subagent. U1 to U4 ran in order, because they share the `bin/` and `obj/` output and `AppSetup.cs`.
- P3: 1 subagent (docs edit pass). The reports ran beside it.

## Self-corrections

- U2: the default host filter would have sent its 400 without `nosniff`. The agent caught it before GREEN and moved `nosniff` into a startup filter. Avoidable. Row 18 showed the same pattern.
- P0: a user story ran to 26 words and failed the prose hook. Avoidable.

## Improvements

- P2: test a framework-made error response for each header rule from the first RED run.
- P4: pin a toolchain band or minor and float the patch, so CI gets servicing fixes with no human step.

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
| code | inline | 3 | 0 |
| content | inline | 1 | 0 |
