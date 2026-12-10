---
title: "Discovery - 0000013-php-laravel-sunset"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000013-php-laravel-sunset

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/php-laravel-versions` exists, and the run changes it |
| Git pre-flight | `claude/zealous-feynman-l3fomx` starts at origin/main (PR #12) plus its merge record |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.10.0`. The component version is `0.4.0`.
- Source: backlog 0000008 asks each prototype to mark a retiring version with `Deprecation` and `Sunset` headers.
- Constraining ADRs: ADR-0010 (version convention), ADR-0004 (no auth), ADR-0021 (the shared header values and the per-row split).
- Precedent: 0000010 added the same headers to the FastAPI prototype (ADR-0022).
- `VersionServiceProvider` loads each `app/Versions/VN/routes.php` under `api/vN`.
- `bootstrap/app.php` calls `withMiddleware()` with no global middleware yet.
- The v1 error responses are a 404 from `UserNotFound` and a 400 from `InvalidUserId`. The router also sends 405 for a wrong method.
- Baseline: pending.
