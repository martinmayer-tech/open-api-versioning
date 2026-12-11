# Build report - 0000027-php-laravel-security

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 10 | 607 | 0 |
| P1 Plan | 0 | primary | 0 | 14 | 0 |
| P2 Implement | 0 | primary | 5 | 341 | 0 |
| P3 Validate and Accept | 1 | primary | 0 | 58 | 1 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000027-php-laravel-security

**Run speed:** standard

## Parallelism

- P0 and P1: no subagent. The agent drafted the P1 artifacts while the baseline suite ran.
- P2: no subagent. U1 to U4 ran in order, because they share `vendor/` and `bootstrap/app.php`, and the docs unit follows the code.
- P3: 1 subagent (docs edit pass). The reports ran beside it.

## Self-corrections

- U1 rework: the framework's malformed-URL 400 lacked `nosniff`, because Laravel raises it in a middleware that ran before the app's own. Avoidable. A global header middleware belongs first in the stack.
- The API index broke its 300-word limit after the docs unit. Avoidable. A shared note under the table costs fewer words than one per row.

## Improvements

- P2: prepend any middleware that must cover every response, and test a framework-made error response.
- P2: the baseline Composer install takes about 10 minutes, because it falls back to git sources. Start the baseline clone at the run start, as this run did.
- P0: let `build-log-phase.mjs confirm` write the design confirmation line. A hand-written line makes it refuse.

## Stops

- Stops: none.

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
| content | inline | 1 | 0 |
