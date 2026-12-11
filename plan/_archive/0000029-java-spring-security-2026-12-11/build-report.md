# Build report - 0000029-java-spring-security

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 132 | 0 |
| P1 Plan | 0 | primary | 2 | 123 | 0 |
| P2 Implement | 0 | primary | 6 | 372 | 0 |
| P3 Validate and Accept | 1 | primary | 2 | 127 | 1 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000029-java-spring-security

**Run speed:** standard

## Parallelism

- P0 and P1: no subagent. The baseline suite ran in the background beside them.
- P2: no subagent. U1 to U4 ran in order, because they share the Maven `target/` output and `LocalOnlyFilter.java`.
- P3: 1 subagent (docs edit pass).

## Self-corrections

- U2: MockMvc sends no `Host`, so the host filter refused every MockMvc test. A test-only customizer now sends `Host: localhost`. Avoidable. The risk register named it as R-003.
- U3: the wider convention filter found 3 handlers, not 2. The old filter had missed the probe v3, which was the S-011 gap. Not avoidable, since the test exposed the gap.
- P1: an acceptance line ran to 27 words and failed the prose hook. Avoidable.

## Improvements

- P1: when a filter reads a request header, plan the test client's default for that header in the Test impact table.
- P3: probe a malformed URL in every row, since the container answers it before the app.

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
