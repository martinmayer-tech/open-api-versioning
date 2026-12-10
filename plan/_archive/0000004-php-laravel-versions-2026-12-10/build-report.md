# Build report - 0000004-php-laravel-versions

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 89 | 0 |
| P1 Plan | 0 | primary | 1 | 68 | 0 |
| P2 Implement | 2 | primary | 12 | 729 | 2 |
| P3 Validate and Accept | 2 | primary | 5 | 331 | 1 |
| P4 Ship | 0 | primary | 0 | 20 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000004-php-laravel-versions

**Run speed:** standard

## Parallelism

- P0 and P1: no subagent. `p0-draft.mjs` drafted the artifacts from run 0000003, and the agent rewrote them for Laravel.
- P2: 2 subagents in 2 batches. U4 (CI job) ran beside the inline U2 and U3. U5 (docs) ran beside the inline U6.
- P3: 2 subagents in 1 batch (security review, docs edit pass).
- Sequential: U1 ran alone, because every later unit uses the providers and the users core.

## Self-corrections

- P2: `composer validate --strict` rejected exact pins in `composer.json`. Avoidable with caret ranges from the start, since the lock file pins.
- P2: `.phpunit.result.cache` reached a commit. Avoidable with the `.gitignore` written before the first test run.
- P3: the security review found Laravel's `/storage` route with forgeable signatures. Avoidable with a route list check in U1 when the app drops `config/`.

## Improvements

- P2: list every framework route in a U1 test when an app runs on framework defaults.
- P2: write `.gitignore` before the first test run in a new component.
- P3: the instruction to verify line cites with `grep -n` worked. The security subagent's cites needed one correction.

## Stops

- Stops: none.
- Rework: REQ-003 (U1): security S-001, the `/storage` route. Cause: framework defaults outside the design.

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
