---
title: "ADR 0021: Sunset headers split by prototype, with one shared header contract"
summary: "Backlog 0000008 ships as one roadmap row per prototype. Every v1 response carries the same Deprecation and Sunset values, declared in the v1 module."
status: "accepted"
component: "-"
version: "0.8.0"
---
# ADR-0021 - Sunset headers split by prototype, with one shared header contract

**Feature:** roadmap
**Decided by:** agent
**Date:** 2026-12-10T18:53:20Z

## Context

The human asked the agent to resolve every open backlog item. Backlog 0000008 asks each prototype to mark a retiring version with `Deprecation` and `Sunset` headers. The north star asks for convention over central edits.

## Decision

- One roadmap row per prototype, in the order of the first seven rows. Python goes first and sets the pattern.
- Version 1 is the retiring version. Each v1 module declares its own dates. No other application file names version 1.
- A version that declares no dates gets no headers, so v2 responses stay unchanged.
- Every v1 response carries `Deprecation: @1796083200`. RFC 9745 defines the value as a date, here 2026-12-01T00:00:00Z.
- Every v1 response also carries `Sunset: Wed, 30 Jun 2027 23:59:59 GMT`. RFC 8594 sets this HTTP-date format.
- The headers apply to every v1 response, including 404, 405, and 422 errors. An unknown version gets no headers.
- The sunset time is a signal only. RFC 8594 expects the resource to stop responding then. The headers do not enforce it.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| One feature for all seven prototypes | One PR | Seven components in one run, beyond the medium budget | Breaks the thin-slice rule |
| A central table of retiring versions | One place to read | Each retirement edits a shared file | Breaks the convention rule |
| Add a `Link` header with `rel="sunset"` | Points to a retirement notice | No notice page exists | Nothing to link to yet |

## Consequences

**Positive:**
- A client sees the same signal from every prototype.

**Negative:**
- Each v1 module holds the dates as literals, so they age.
- A prototype keeps serving v1 after the sunset time until a later change removes it.

**Risks:**
- A framework adds its own deprecation headers in another format. Each run's tests pin the exact values.

## Related ADRs

- ADR-0001 - related-to
