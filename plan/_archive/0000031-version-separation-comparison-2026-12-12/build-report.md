# Build report - 0000031-version-separation-comparison

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 1 | primary | 2 | 155 | 0 |
| P1 Plan | 0 | primary | 2 | 129 | 0 |
| P2 Implement | 14 | primary | 21 | 1288 | 0 |
| P3 Validate and Accept | 1 | primary | 3 | 225 | 0 |
| P4 Ship | 0 | primary | 0 | 14 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000031-version-separation-comparison

**Run speed:** standard

## Parallelism

- P0: 1 subagent surveyed the seven prototypes while discovery went on. The baseline suite ran in the background.
- P1: no subagent.
- P2: 14 subagents, in order. Each requirement ran test-writer, implementer, and refactor in sequence, as they share `cli.mjs`. The REQ-003 refactor ran beside the inline comparison document unit.
- P3: 1 subagent (docs edit pass).

## Self-corrections

- REQ-001 rework: the `#` comment marker hid Rust and PHP `#[` attribute lines. Avoidable. The P1 requirement listed comment markers without checking each stack's attribute syntax.
- Build log markers: hand-written `RED:` and `GREEN:` lines carried detail after the unit name, so `build-log-check.mjs` could not pair them. Avoidable. Use `build-log-mark.mjs` for every marker and log detail on a separate line.

## Improvements

- P1: test each line filter against a sample line from every stack before it goes into a requirement.
- P2: give each test-writer the exact `node --test` file glob, since Node 22 does not expand a folder argument.
- P4: `product-version.mjs` derives 0.9.0 under `max-component-version`, below the product's 0.21.0. File a backlog entry to align the policy with the product history.

## Stops

- Stops: none.
- Rework: REQ-001 (U1): the `#` marker hid `#[` attribute lines.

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
| code | primary | 7 | 1 |
| docs | inline | 2 | 0 |
| test | cheaper | 3 | 0 |
