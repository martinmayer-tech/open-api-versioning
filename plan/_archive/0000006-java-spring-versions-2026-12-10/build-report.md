# Build report - 0000006-java-spring-versions

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 3 | 217 | 0 |
| P1 Plan | 0 | primary | 1 | 83 | 0 |
| P2 Implement | 2 | primary | 7 | 463 | 2 |
| P3 Validate and Accept | 2 | primary | 9 | 575 | 1 |
| P4 Ship | 0 | primary | 0 | 27 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000006-java-spring-versions

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 3 | 217 | 0 |
| P1 Plan | 0 | primary | 1 | 83 | 0 |
| P2 Implement | 2 | primary | 7 | 463 | 2 |
| P3 Validate and Accept | 2 | primary | 9 | 575 | 1 |
| P4 Ship | 0 | primary | 0 | 20 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000006-java-spring-versions

**Run speed:** standard

## Parallelism

- P0 and P1: no subagent. `p0-draft.mjs` drafted the artifacts from run 0000005, and the agent rewrote them for Spring Boot.
- P2: 2 subagents in 2 batches. U4 (CI job) ran beside the inline U2 and U3. U5 (docs) ran beside the inline U6.
- P3: 2 subagents in 1 batch (security review, docs edit pass). The clean clone suite and the live checks ran beside them.
- Sequential: U1 ran alone, because every later unit uses the users core and the handler mapping.

## Self-corrections

- P2: a bare `pom.xml` OSV scan saw starters with no version and checked nothing. The job now scans a resolved SBOM. Avoidable with a P1 check of how the scanner reads Maven files.
- P2: two `UsersController` beans clashed, and every request returned 400. The fixes were a fully qualified bean name generator and `addMappedVersion`. Avoidable with a spike of the Spring 7 version API in P1.
- P3: the live test printed to `System.out`, against the Java library standard. Now an assertion carries the p95. Avoidable with a P2 read of the standard.

## Improvements

- P1: spike the framework's versioning API before the design names the mechanism.
- P2: check a scanner's input format against a resolved lock or SBOM before the CI job lands.
- P3: give the security review the risk register first, so it flags gaps against each row.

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
| config | cheaper | 1 | 0 |
| docs | primary | 1 | 0 |
| test | inline | 1 | 0 |
