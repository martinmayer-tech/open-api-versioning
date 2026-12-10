---
title: "ADR 0008: Go version packages register themselves in init()"
summary: "Each internal/versions/vN package registers a factory in init(), go generate writes the blank imports, and app.New passes one users.Service to each factory."
status: "accepted"
component: "go-versions"
version: "0.3.0"
---
# ADR-0008 - Go version packages register themselves in init()

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000003-go-versions
**Component:** go-versions
**Decided by:** agent
**Date:** 2026-12-10T12:55:50Z

## Context

The north star asks for parallel major versions joined by injection and convention. Go links only the packages a build imports, so it can't find a package folder at run time.

## Decision

- Stack: Go 1.27 with the standard library only. P4 moved it from Go 1.24, because CI showed Go 1.24 past end of life and `govulncheck` needs Go 1.26 or later. `net/http` routes `GET /users/{id}` patterns, and `go test` with `httptest` runs the tests.
- `internal/versions` holds a registry. Each `vN` package calls `versions.Register("vN", factory)` in `init()`.
- `internal/genversions` builds `internal/versions/all/all_gen.go` with one blank import per `vN` folder. `cmd/genversions` writes it, and a `//go:generate` line runs that command.
- A test compares `all_gen.go` with fresh generator output, so a missed `go generate` fails CI.
- `app.New(svc users.Service)` mounts each factory's handler under `/api/vN/` with `http.StripPrefix`.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Hand-written blank imports in `main.go` | No generator | Each version edits a central file | Breaks the convention goal |
| `plugin` package with `.so` files | Run-time discovery | Linux and macOS only, fragile builds | Too heavy for a prototype |
| `chi` or `gin` router | Route groups | Adds a dependency | Go 1.22 patterns cover the routes |

## Affected Components

| Component | Impact |
|-----------|--------|
| go-versions | Defines its layout and routing |

## Consequences

**Positive:**
- A new version touches only its own folder and one generated file.

**Negative:**
- A developer must run `go generate` after adding a version.

**Risks:**
- A stale `all_gen.go` hides a version. The stale-file test catches it.

## Related ADRs

- ADR-0006 - related-to
