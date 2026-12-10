---
title: "ADR 0024: Go retirement headers from an init() call and a handler wrapper"
summary: "A Go version package calls versions.Retire in init(), and app.New wraps that version's handler to add the Deprecation and Sunset headers."
status: "accepted"
component: "go-versions"
version: "0.10.0"
---
# ADR-0024 - Go retirement headers from an init() call and a handler wrapper

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000012-go-sunset
**Component:** go-versions
**Decided by:** agent
**Date:** 2026-12-10T19:18:05Z

## Context

ADR-0021 sets the header values for every prototype. Each Go version package joins a process-wide registry from `init()` (ADR-0008). Each version's handler writes its own 404, 400, and 405 responses.

## Decision

- `versions.Retirement` holds both times and formats both headers.
- A version package calls `versions.Retire(name, retirement)` in `init()`, next to `versions.Register`. `Retire` panics on any of these inputs:
  - a name that does not match `v[0-9]+`
  - a zero deprecation or sunset time
  - a sunset that does not come after the deprecation
  - a name that already has a retirement
- `app.NewWith` wraps the handler of each retiring version. The wrapper sets the headers before the version handler runs. `app.NewFrom` keeps its signature and declares no retirements.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Add the retirement to `Factory` or `Registry` | One call per version | Changes the registry type that ADR-0008 and its tests use | Breaks a settled interface |
| Set the headers inside `users.Handler` | No wrapper | The shared handler would need to know about versions | Mixes the version into the shared code |
| One middleware that matches path prefixes | Mirrors ADR-0022 | Needs a prefix match that the mux already does | Repeats the mux |

## Affected Components

| Component | Impact |
|-----------|--------|
| go-versions | Adds `Retirement`, `Retire`, `app.NewWith`, and v1's `Retire` call |

## Consequences

**Positive:**
- Every v1 response that reaches the v1 handler carries the headers, errors included.
- `/api/v10/` cannot get the v1 headers, because the mux mounts the wrapper only under `/api/v1/`.

**Negative:**
- The mux redirect from `/api/v1` to `/api/v1/` carries no header. It is not a v1 response.
- The app still serves v1 after the sunset time. No code enforces the sunset.

**Risks:**
- A version that calls `Retire` but not `Register` declares dates that nothing uses. `app.NewWith` ignores such a name.

## Related ADRs

- ADR-0008 - related-to
- ADR-0021 - related-to
