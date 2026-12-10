---
title: "ADR 0032: Go security findings fixed by a loopback check, nosniff, an echo cap, and a pinned toolchain"
summary: "The Go prototype refuses a non-loopback ADDR, sends nosniff, caps the echoed id, and pins its runner and Go release. The planted-package and govulncheck points stay accepted."
status: "accepted"
component: "go-versions"
version: "0.17.0"
---
# ADR-0032 - Go security findings fixed by a loopback check, nosniff, an echo cap, and a pinned toolchain

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000026-go-security
**Component:** go-versions
**Decided by:** agent
**Date:** 2026-12-10T21:07:37Z

## Context

Backlog 0000019 lists 7 open findings from the 0000003 security review. ADR-0029 sets the shared baseline. Each finding still holds on `main`.

## Decision

| Finding | Outcome | How |
|---------|---------|-----|
| S-002 | fixed | `app.ListenAddr` refuses an empty or non-loopback host. `cmd/server` exits with status 2 before it listens. No opt-in exists, as ADR-0029 sets. |
| S-004 | fixed | The `INVALID_ID` message quotes at most 64 bytes of the id, then `...`. |
| S-005 | fixed | `app.NewWith` wraps the whole mux, so every response carries `nosniff`. |
| S-006 | accepted | A planted `vN` package needs write access to the source tree. Code review covers it, as for any other code. |
| S-007 | accepted | `go run ...@v1.10.0` pins the release. The Go checksum database verifies the module. A tools module would add requirements to a module that has none. |
| S-008 | fixed | The job runs on `ubuntu-26.04` with `go-version: 1.27.0`, and a step checks `go version`. The checkout comment names `v4.4.0`. |
| S-012 | fixed | `cancel-in-progress` is false on `main`. |

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| An opt-in variable for a LAN bind | Helps a demo on a LAN | Opens the app with no auth | ADR-0029 refuses a non-loopback bind |
| Drop the id from the message | No echo at all | Changes the shared contract | ADR-0029 keeps the id |
| `govulncheck` as a `tool` in `go.mod` | A `go.sum` hash in the repo | Adds module requirements to a stdlib-only module | The checksum database already verifies it |

## Consequences

**Positive:**
- No finding of 0000003 stays open.
- A run on `main` always gets its `govulncheck` result.

**Negative:**
- A developer can't serve the prototype on a LAN, even on purpose.

**Risks:**
- A planted `vN` package still runs at start. Code review is the only check against it.

## Related ADRs

- ADR-0004 - related-to
- ADR-0008 - related-to
- ADR-0029 - implements
