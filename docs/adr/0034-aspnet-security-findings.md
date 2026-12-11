---
title: "ADR 0034: ASP.NET security findings fixed by a loopback check, a host filter, nosniff, an echo cap, and a pinned SDK band"
summary: "The ASP.NET prototype refuses a non-loopback server address and a foreign Host. It sends nosniff and no Server header, caps the echoed id, and pins its runner and SDK band."
status: "proposed"
component: "dotnet-aspnet-versions"
version: "0.19.0"
---
# ADR-0034 - ASP.NET security findings fixed by a loopback check, a host filter, nosniff, an echo cap, and a pinned SDK band

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000028-dotnet-aspnet-security
**Component:** dotnet-aspnet-versions
**Decided by:** agent
**Date:** 2026-12-11T03:22:26Z

## Context

Backlog 0000021 lists 6 open findings from the 0000005 security review. ADR-0029 sets the shared baseline. Each finding still holds on `main`.

## Decision

| Finding | Outcome | How |
|---------|---------|-----|
| S-001 | fixed | `LoopbackUrls` checks each configured server address. `Program` exits with status 2 on one that is not loopback. No opt-in exists, as ADR-0029 sets. |
| S-002 | fixed | Host filtering allows `localhost`, `127.0.0.1`, and `[::1]` with any port. A foreign or empty `Host` gets a 400. |
| S-003 | fixed | The `INVALID_ID` message quotes at most 64 bytes of the id, cut on a character boundary, then `...`. |
| S-004 | fixed | A middleware runs first and sets `nosniff`. Kestrel sends no `Server` header. |
| S-008 | fixed | The job runs on `ubuntu-26.04` with SDK band `10.0.4xx`. The checkout comment names `v4.4.0`. A run on `main` is never cancelled. |
| S-009 | fixed | The `10.0.4xx` band installs its newest patch, which carries the newest servicing runtime. A step prints the runtime list, and the README asks for the newest runtime. |

CI pins the SDK band, not an exact patch. The newest patch of a band carries the newest runtime fixes, and the package scan can't see the shared framework.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| A warning on a non-loopback address | Allows a demo on a LAN | Opens the app with no auth | ADR-0029 refuses a non-loopback bind |
| An exact SDK patch in `global.json` | Fully reproducible | Misses servicing fixes until a human bumps it, and the build host runs another band | The Go row needed two bumps in one PR |
| `JavaScriptEncoder.Default` for JSON | Escapes `<` and `>` | Changes the exact bytes of every body | `nosniff` and the JSON content type already stop sniffing |

## Consequences

**Positive:**
- No finding of 0000005 stays open.
- CI picks up each servicing release without an edit.

**Negative:**
- A developer can't serve the prototype on a LAN, even on purpose.
- Two CI runs can use different SDK patches.

**Risks:**
- A new configuration key that binds an address would bypass the check.

## Related ADRs

- ADR-0004 - related-to
- ADR-0029 - implements
- ADR-0033 - related-to
