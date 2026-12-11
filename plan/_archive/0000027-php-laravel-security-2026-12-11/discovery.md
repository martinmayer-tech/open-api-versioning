---
title: "Discovery - 0000027-php-laravel-security"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000027-php-laravel-security

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/php-laravel-versions` exists, and the run changes it |
| Git pre-flight | `claude/zealous-feynman-l3fomx` starts at origin/main (PR #20) plus its merge record |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.17.0`. The component version is `0.5.0`.
- Source: backlog 0000020 lists 7 open findings from the 0000004 security review.
- Constraining ADRs: ADR-0004 (no auth), ADR-0029 (the shared hardening baseline).
- Each finding still holds on `main`:
  - S-003: `php artisan serve --host=0.0.0.0` binds every interface. No code refuses it.
  - S-005: `InvalidUserId` echoes the raw id with no length cap.
  - S-006: no response carries `nosniff`. The PHP runtime adds `X-Powered-By`.
  - S-007: the id pattern ends in `$`, so `1%0A` parses as user 1.
  - S-008: `VersionServiceProvider` includes each `app/Versions/V*/routes.php` it finds.
  - S-010: the workflow runs on `ubuntu-latest`, the checkout comment names `v4`, and `composer:v2` floats.
  - S-017: `cancel-in-progress: true` also cancels runs on `main`.
- The last green `main` run used `ubuntu-26.04`, PHP 8.3.37, and Composer 2.11.4.
- `composer audit` on `main` finds no advisory.
- The framework is Laravel 13.46.0. Its `serve` command takes `--host` or `SERVER_HOST`.
- Baseline: pending.
