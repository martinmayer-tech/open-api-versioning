---
title: "Discovery - 0000004-php-laravel-versions"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000004-php-laravel-versions

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ sits beside plan/_archive/0000003-go-versions-2026-12-10` |
| Git pre-flight | `claude/zealous-feynman-l3fomx starts at origin/main e042190 (PR #4) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.3.0`
- Prior features: `0000003-go-versions` (2026-12-10) shipped the last row.
- Constraining ADRs: ADR-0001 (one feature per language, shared users contract), ADR-0004 (no auth or rate limiting in local prototypes).
- Component map: `python-fastapi-versions`, `typescript-nestjs-versions`, and `go-versions`. Each owns its own in-memory seed.
- PHP toolchain: PHP 8.3.6 with OPcache, Composer installed. Packagist is reachable.
- Latest on Packagist: `laravel/framework` v13.46.0 (PHP ^8.3). `phpunit/phpunit` 13.5.2 needs PHP 8.4.1, so the component uses PHPUnit 12.5.48 (PHP 8.3 or later).
- Laravel 13 boots with no `config/` folder, so the app needs only `bootstrap/app.php`, `public/index.php`, and its own classes.
- Lesson from 0000003: CI must use a toolchain that the scan tools support. PHP 8.3 has security support until the end of 2027.
- Open backlog: 0000008 (sunset headers). It serves no Laravel row, so it stays.
- Baseline: 77 tests passed, 0 failed, in a clean clone.
