---
title: "Discovery - 0000015-java-spring-sunset"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000015-java-spring-sunset

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/java-spring-versions` exists, and the run changes it |
| Git pre-flight | `claude/zealous-feynman-l3fomx` starts at origin/main (PR #14) plus its merge record |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.12.0`. The component version is `0.6.0`.
- Source: backlog 0000008 asks each prototype to mark a retiring version with `Deprecation` and `Sunset` headers.
- Constraining ADRs: ADR-0015 (version convention), ADR-0004 (no auth), ADR-0021 (the shared header values and the per-row split).
- Precedent: 0000010 added the same headers to the FastAPI prototype (ADR-0022).
- `VersionedHandlerMapping` gives each controller in package `...versions.vN` the prefix `/api/v{version}` and version N. `ConventionTest` imports a `probe.versions.v3` controller.
- Spring reads the version from path segment 1 and also accepts `/api/v1.0/` as version 1, so a plain path prefix would miss that alias.
- Spring's own deprecation handler runs only after a handler matches. A 405 or an unmapped v1 path would miss the headers, which ADR-0021 forbids.
- Baseline: pending.
