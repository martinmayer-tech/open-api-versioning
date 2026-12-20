---
title: "ADR 0045: axum review findings closed"
summary: "Row 30 resolves all 8 findings of backlog entry 0000050 and three gaps from discovery. The host 400 gains its JSON body, and a misnamed version file stops the build."
status: "proposed"
component: "rust-axum-versions"
version: "0.30.0"
---
# ADR-0045 - axum review findings closed

**Feature:** 0000042-rust-axum-improvement
**Decided by:** agent
**Date:** 2026-12-20T21:47:16Z

## Context

The code review sweep filed 8 findings for the axum prototype in backlog entry 0000050, all low or info. Discovery added three gaps:
- The host 400 has an empty body, while five other prototypes send JSON `HOST_NOT_ALLOWED`.
- `build.rs` only warns on a misnamed version file. ADR-0040 counts only a loud failure as a guard.
- The isolation test misses `use super::v2;`.

ADR-0038 sets the closure rule and the host rule.

## Decision

- The host layer answers a foreign, missing, or repeated `Host` with the JSON `HOST_NOT_ALLOWED` 400 and `nosniff`. `OPTIONS *` with a foreign `Host` gets the same answer.
- RS-05: the port must fall from 1 to 65535 with no leading zero.
- The build script fails and names each file in `src/versions` that starts with v or V, holds a digit, and breaks the `vN.rs` rule. A helper with no digit, such as `validate.rs`, stays allowed.
- The isolation test fails if a version file names another version, uses `super::`, or includes another file.
- RS-03: `serve_with` takes the connection cap, and a test fills a cap of two.
- P3 security review: each connection closes after 60 seconds, so a client that never reads its responses cannot hold a slot. The build error quotes each file name.
- RS-04: tests cover the bind failure and the default wrapper. The accept-error retry stays untested, because a test cannot make `accept` fail on demand.
- RS-01, RS-02, RS-06, RS-07, RS-08:
  - `serde_json` moves to dev-dependencies.
  - The coverage doc takes measured figures.
  - A comment ties the path rejection message to the single-segment routes.
  - One test helper removes its temp folder.
  - The workflow triggers on `main` only.
- Row 31 refreshes the axum guard evidence in `evidence.json`, because the metrics component owns that file.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Keep the build warning | No build break | Nobody reads a build log in a demo | ADR-0040 counts only a loud failure |
| Fail on any `v*.rs` name | Stricter | Blocks a helper such as `validate.rs` | A digit marks a version attempt |
| Match each `PathRejection` variant | Exact messages | Unreachable code on single-segment routes | A comment states the tie and costs nothing |

## Consequences

**Positive:**
- Every prototype but Laravel sends the JSON host 400.
- A misnamed version file fails at build time, before any test runs.

**Negative:**
- The host 400 body changes from empty to JSON.

**Risks:**
- The wiring line ranges in `evidence.json` can go stale. This run regenerates the comparison block and marks the axum wiring figure provisional until row 31.

## Related ADRs

- ADR-0018 - related-to
- ADR-0036 - related-to
- ADR-0038 - related-to
- ADR-0040 - related-to
