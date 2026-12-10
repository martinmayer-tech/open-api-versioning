# Build Report - 0000002-typescript-nestjs-versions

## Parallelism

- P1: 2 subagents in 1 batch (requirements, and scope with risks and glossary).
- P2: 6 subagents in 3 batches (core, then v1, v2, and CI, then tests and docs).
- P3: 2 subagents in 1 batch (security review, docs edit pass).
- Sequential: P2 unit U1 ran alone, because every later unit imports its core module and loader.

## Self-corrections

- P3 review: a CI audit step and a Node `engines` field. Avoidable with an audit step in the U4 CI template.

## Improvements

- P2: copy the CI audit step into each new prototype's workflow from the start.
- P3: tell the docs edit subagent to check claims against the test files, not only `src/`. It removed a true latency claim.

## Stops

- Stops: none.
- Rework lines: none.

## Inherited failures

- `pack-tests`: 3 tests fail on `main` (backlog 0000009). The human approved the same departure for PR #1.
