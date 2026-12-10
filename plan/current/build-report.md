# Build Report - 0000026-go-security

**Run speed:** standard

## Parallelism

- P0 and P1: no subagent. The agent wrote the artifacts from the 0000024 shape.
- P2: no subagent. U1 to U4 ran in order, because they share the Go build cache and the docs unit follows the code.
- P3: 1 subagent (docs edit pass). The reports ran beside it.

## Self-corrections

- U2 RED: the binary test hung on the old server, which listened on `0.0.0.0`. Avoidable. A test that starts a process needs a timeout from the start.

## Improvements

- P2: give every test that starts a process a context timeout before its first run.
- P2: keep version numbers out of repo-level docs. The docs check flags them as history markers.

## Stops

- Stops: none.

## Inherited failures

- Inherited failures: none.
