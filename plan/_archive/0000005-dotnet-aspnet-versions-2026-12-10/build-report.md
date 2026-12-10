# Build report - 0000005-dotnet-aspnet-versions

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 3 | 197 | 0 |
| P1 Plan | 0 | primary | 2 | 137 | 0 |
| P2 Implement | 2 | primary | 7 | 445 | 2 |
| P3 Validate and Accept | 2 | primary | 6 | 411 | 1 |
| P4 Ship | 0 | primary | 0 | 29 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000005-dotnet-aspnet-versions

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 3 | 197 | 0 |
| P1 Plan | 0 | primary | 2 | 137 | 0 |
| P2 Implement | 2 | primary | 7 | 445 | 2 |
| P3 Validate and Accept | 2 | primary | 6 | 411 | 1 |
| P4 Ship | 0 | primary | 0 | 20 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000005-dotnet-aspnet-versions

**Run speed:** standard

## Parallelism

- P0 and P1: no subagent. `p0-draft.mjs` drafted the artifacts from run 0000004, and the agent rewrote them for ASP.NET Core.
- P2: 2 subagents in 2 batches. U4 (CI job) ran beside the inline U2 and U3. U5 (docs) ran beside the inline U6.
- P3: 2 subagents in 1 batch (security review, docs edit pass). The clean clone suite and the live checks ran beside them.
- Sequential: U1 ran alone, because every later unit uses the app set-up and the users core.

## Self-corrections

- P2: xunit.v3 4 refused VSTest on the .NET 10 SDK. The agent moved the tests to Microsoft.Testing.Platform with `coverlet.MTP`. Avoidable with a P1 check of the test runner rules.
- P2: one U2 test run failed while the U4 subagent built the same `bin` and `obj` folders. Avoidable with a separate build output for the subagent.
- P3: the security review found that the id pattern accepted a trailing newline (S-005). Avoidable with `\z` from the start in .NET patterns.
- P3: the docs edit pass claimed quotes appear as `\u0022`. The live output showed `\"`, so the agent reverted that fix.

## Improvements

- P1: check the test framework's runner rules against the SDK before the plan names packages.
- P2: give a subagent that builds .NET code its own scratch copy, or let it skip the build.
- P3: give the docs edit pass the live output of one request, so it does not reason about encoder defaults.

## Stops

- Stops: none.
- Rework: REQ-001 (U1): security S-005, the trailing newline in the id pattern. Cause: `$` in .NET also matches before a final newline.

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
| code | inline | 3 | 1 |
| config | cheaper | 1 | 0 |
| docs | primary | 1 | 0 |
| test | inline | 1 | 0 |
