# Build Report - 0000014-dotnet-aspnet-sunset

**Run speed:** standard

## Parallelism

- P0 and P1: no subagent. A scratch generator wrote the artifacts from the 0000011 shape with ASP.NET Core values.
- P2: no subagent. U1, U2, and U3 ran in order, because each needs the one before.
- P3: 1 subagent (docs edit pass). The clean clone suite ran beside it. The security review ran inline, because the change adds two static headers.

## Self-corrections

- `RetiringVersions` read the Api assembly twice, because `AppSetup` adds it as an application part again. The app returned 500 until the scan took distinct types. Avoidable: a check of the part list before the scan would have shown it.

## Improvements

- P1: read the app setup for duplicate application parts before a design scans types.
- P3: check a shared index page's word count before the edit, so a near-limit page gets its trim in P2.

## Stops

- Stops: none.

## Inherited failures

- Inherited failures: none.
