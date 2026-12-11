# Build report - 0000030-rust-axum-security

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 87 | 0 |
| P1 Plan | 0 | primary | 1 | 66 | 0 |
| P2 Implement | 0 | primary | 5 | 313 | 0 |
| P3 Validate and Accept | 1 | primary | 2 | 154 | 1 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000030-rust-axum-security

**Run speed:** standard

## Parallelism

- P0 and P1: no subagent. The baseline suite ran in the background beside them.
- P2: no subagent. U1 to U4 ran in order, because they share the Cargo `target/` output and `src/app.rs`.
- P3: 1 subagent (docs edit pass).

## Self-corrections

- P0: two user stories ran past 25 words and failed the prose hook. Avoidable. A story that names three outcomes needs a shorter form from the start.

## Improvements

- P0: draft each user story under 20 words, so the prose hook passes on the first write.
- P3: probe an idle keep-alive connection along with a partial and a silent one, since each needs its own close.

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
