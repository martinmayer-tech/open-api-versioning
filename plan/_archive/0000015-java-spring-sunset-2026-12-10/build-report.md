# Build report - 0000015-java-spring-sunset

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 152 | 0 |
| P1 Plan | 0 | primary | 0 | 20 | 0 |
| P2 Implement | 0 | primary | 5 | 301 | 0 |
| P3 Validate and Accept | 1 | primary | 2 | 163 | 1 |
| P4 Ship | 0 | primary | 0 | 16 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000015-java-spring-sunset

**Run speed:** standard

## Parallelism

- P0 and P1: no subagent. A scratch generator wrote the artifacts from the 0000011 shape with Spring Boot values.
- P2: no subagent. U1, U2, and U3 ran in order, because each needs the one before.
- P3: 1 subagent (docs edit pass). The clean clone suite and the live check ran beside it. The security review ran inline, because the change adds two static headers.

## Self-corrections

- None.

## Improvements

- P1: name the package of each new class from the access it needs, so a package-private helper does not move the file in P2.
- P4 of earlier rows: update `component.yml` and `docs/scope.md` when a deferred item ships. Rows 8 to 12 left the headers listed as deferred.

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
