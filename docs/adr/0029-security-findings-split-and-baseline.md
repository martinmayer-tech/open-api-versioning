---
title: "ADR 0029: Security findings resolved by prototype, with one shared hardening baseline"
summary: "Backlog entries 0000017 to 0000023 ship as one roadmap row per prototype. Each open finding ends fixed or accepted, and shared rules keep the fixes alike."
status: "accepted"
component: "-"
version: "0.15.0"
---
# ADR-0029 - Security findings resolved by prototype, with one shared hardening baseline

**Feature:** roadmap
**Decided by:** agent
**Date:** 2026-12-10T20:37:15Z

## Context

The human asked the agent to resolve the security backlog. The P3 security reviews of rows 1 to 7 left 50 findings open, none above medium. Backlog entries 0000017 to 0000023 list them, one entry per prototype. ADR-0004 limits each prototype to local use with no auth.

## Decision

- One roadmap row per prototype, in the order of the first seven rows. Each row picks up its backlog entry and checks each finding again on `main`.
- Each finding ends fixed, or accepted in the row's ADR with a reason. No finding stays open.
- The users contract stays unchanged. The 400 body keeps the rejected id, because the contract quotes it.
- Every response carries `X-Content-Type-Options: nosniff`, so no browser reads a JSON error body as HTML.
- Where a finding names the `Host` header, the app answers 400 unless the host is `localhost`, `127.0.0.1`, or `[::1]`, with any port.
- Where a finding names the bind address, the app refuses to start on an address that is not loopback.
- In CI, each workflow pins every third-party action to a full commit SHA, with a comment that names the exact release. Each workflow also pins its toolchain version. Each component runs a dependency audit. A run on `main` is never cancelled.
- ADR-0004 stands. Auth and rate limits stay out of scope.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| One feature for all 50 findings | One PR | Seven components in one run, beyond the medium budget | Breaks the thin-slice rule |
| One row per theme across all prototypes | Each rule lands at once | Each row touches seven components and seven CI files | Breaks the one-component rule for a run |
| Drop the id from the 400 message | Removes the echo | Changes the shared contract in seven apps | `nosniff` and JSON escaping already close the risk |
| Add auth now | Closes the accepted auth finding | Adds logic beyond the north star | ADR-0004 keeps the prototypes local |

## Consequences

**Positive:**
- Every prototype meets the same hardening baseline.
- The backlog ends empty, with a recorded reason for each accepted finding.

**Negative:**
- A host check rejects a client that uses a LAN name, which ADR-0004 does not support anyway.

**Risks:**
- A finding may no longer hold on `main`. Each row checks it again and records the result.

## Related ADRs

- ADR-0004 - related-to
- ADR-0021 - related-to
