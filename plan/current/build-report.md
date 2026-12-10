# Build Report - 0000012-go-sunset

**Run speed:** standard

## Parallelism

- P0 and P1: no subagent. A scratch generator wrote the artifacts from the 0000011 shape with Go values.
- P2: no subagent. U1, U2, and U3 ran in order, because each needs the one before.
- P3: 1 subagent (docs edit pass). The clean clone suite ran beside the live check. The security review ran inline, because the change adds two static headers.

## Self-corrections

- None.

## Improvements

- P1: write the generator text per framework idiom, because the Go row first said `RETIREMENT` where Go uses a `Retire` call.
- P3: probe `HEAD` with `curl -I`, because `curl -X HEAD` waits for a body.

## Stops

- Stops: none.

## Inherited failures

- Inherited failures: none.
