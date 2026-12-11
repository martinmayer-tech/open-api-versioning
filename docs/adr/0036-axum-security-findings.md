---
title: "ADR 0036: axum security findings fixed by a loopback check, a host layer, connection limits, nosniff, an echo cap, and strict discovery"
summary: "The axum prototype refuses a non-loopback ADDR and a foreign Host, times out slow header blocks, caps connections, sends nosniff, caps the echoed id, and builds only regular version files."
status: "proposed"
component: "rust-axum-versions"
version: "0.21.0"
---
# ADR-0036 - axum security findings fixed by a loopback check, a host layer, connection limits, nosniff, an echo cap, and strict discovery

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000030-rust-axum-security
**Component:** rust-axum-versions
**Decided by:** agent
**Date:** 2026-12-11T03:47:04Z

## Context

Backlog 0000023 lists 9 open findings from the 0000007 security review. ADR-0029 sets the shared baseline. Each finding still holds on `main`.

## Decision

| Finding | Outcome | How |
|---------|---------|-----|
| S-001 | fixed | `check_addr` parses `ADDR` as a socket address and maps `localhost` to `127.0.0.1`. It refuses host names and addresses that are not loopback. `main` exits with status 2 on a refusal. No opt-in exists, as ADR-0029 sets. |
| S-002 | fixed | A host layer in `serve()` answers 400 unless one `Host` header names `localhost`, `127.0.0.1`, or `[::1]`. An absolute-form target must name the same hosts. |
| S-003 | fixed | `serve()` drives each connection through hyper's HTTP/1 builder with a 10-second header read timeout. A semaphore holds open connections to 256. |
| S-004 | fixed | The `INVALID_ID` message quotes at most 64 bytes of the id, cut on a character boundary, then `...`. |
| S-005 | fixed | A layer on `app()` sets `nosniff` on every response. `serve()` sets it again outside the host layer, so the host 400 carries it. |
| S-007 | fixed | `discover` fails the build on a symlink or folder named `vN.rs`. |
| S-008 | fixed | `build.rs` prints a `cargo::warning` for each misnamed version file. |
| S-011 | fixed | Both jobs run on `ubuntu-26.04`. The checkout comment names `v4.4.0`. CI never cancels a run on `main`, and the cache saves on `main` only. `dtolnay/rust-toolchain` publishes only the moving `v1` tag, so its comment stays `v1`. The OSV image tag stays as the action release sets it. |
| S-012 | fixed | A weekly `schedule:` runs the workflow, so the scan sees new advisories. |

`hyper` and `hyper-util` become direct dependencies. Both already sit in `Cargo.lock` under axum.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Keep `axum::serve` and add a `tower` timeout | No new direct dependency | A request timeout starts after the headers arrive, so it misses a slowloris client | It leaves S-003 open |
| A warning on a non-loopback `ADDR` | Allows a demo on a LAN | Opens the app with no auth | ADR-0029 refuses a non-loopback bind |
| The host check inside `app()` | Covers the in-process tests too | The in-process tests send no `Host`, as no network client would | `serve()` is the only network path |

## Consequences

**Positive:**
- No finding of 0000007 stays open.
- A slow or silent client can't hold the server.

**Negative:**
- A developer can't serve the prototype on a LAN, even on purpose.
- `serve()` owns more code that `axum::serve` once held.

**Risks:**
- A later hyper release could change the header timeout default or its scope.

## Related ADRs

- ADR-0004 - related-to
- ADR-0018 - related-to
- ADR-0020 - related-to
- ADR-0029 - implements
- ADR-0035 - related-to
