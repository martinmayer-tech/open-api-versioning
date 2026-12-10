# Build report - 0000007-rust-axum-versions

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 142 | 0 |
| P1 Plan | 0 | primary | 204 | 12290 | 0 |
| P2 Implement | 2 | primary | 7 | 460 | 2 |
| P3 Validate and Accept | 2 | primary | 13 | 827 | 1 |
| P4 Ship | 0 | primary | 0 | 23 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000007-rust-axum-versions

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 142 | 0 |
| P1 Plan | 0 | primary | 204 | 12290 | 0 |
| P2 Implement | 2 | primary | 7 | 460 | 2 |
| P3 Validate and Accept | 2 | primary | 13 | 827 | 1 |
| P4 Ship | 0 | primary | 0 | 20 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.
- The P1 time includes about 3 hours and 23 minutes while the session worker restarted. The P1 work itself took about 2 minutes.

# Build Report - 0000007-rust-axum-versions

**Run speed:** standard

## Parallelism

- P0 and P1: no subagent. `p0-draft.mjs` drafted the artifacts from run 0000006, and the agent rewrote them for Rust and axum.
- P2: 2 subagents in 2 batches. U4 (CI job) ran beside the inline U2 and U3. U5 (docs) ran beside the inline U6.
- P3: 2 subagents in 1 batch (security review, docs edit pass). The clean clone suite and the live checks ran beside them.
- Sequential: U1 ran alone, because every later unit uses the app and the users core.

## Self-corrections

- P2: the coverage gate read 89.89%, because `main.rs` had no test. The bind and serve logic moved into the library. Avoidable with a thin binary from the start.
- P2: the live test failed to compile without the tokio `io-util` feature. Avoidable with a check of the feature flags before the test.
- P3: the security review found that a non-UTF-8 id got a plain-text 400 (S-006). Avoidable with a test of axum's `Path` rejection in P2.
- P3: the first clean clone tested the commit before the S-006 fix, so the agent stopped it and ran it again.

## Improvements

- P1: name the binary entry point as untested code in the coverage plan.
- P2: list the framework's own rejections in each requirement's input validation section.
- P3: start the clean clone after the security review, when the review can change code.

## Stops

- Stops: none.
- Rework: REQ-003 (U1): the coverage gate at 89.89%. Cause: an untested `main.rs`.
- Rework: REQ-001 (U1): security S-006. Cause: axum's `Path` rejection returns plain text.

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
| code | inline | 3 | 2 |
| config | cheaper | 1 | 0 |
| docs | primary | 1 | 0 |
| test | inline | 1 | 0 |
