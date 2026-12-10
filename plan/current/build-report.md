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
