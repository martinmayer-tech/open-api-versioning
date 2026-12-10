---
title: "Backlog Entry: 0000020 - Laravel security findings"
summary: "The open findings from the 0000004 security review of php-laravel-versions."
status: "open"
priority: "medium"
theme: "security"
---
# Backlog Entry: 0000020 - Laravel security findings

**Source feature:** 0000004-php-laravel-versions

**Source phase:** P3

**Deferral source:** human request

**Date filed:** 2026-12-10

---

## Problem

The P3 security review of 0000004 left 7 findings open: S-003, S-005, S-006, S-007, S-008, S-010, S-017. The review is at `plan/_archive/0000004-php-laravel-versions-2026-12-10/security-report.md`. The table lists each open finding. The review holds the full text and the suggested mitigation.

| Finding | Severity | Category | First location named |
|---------|----------|----------|----------------------|
| S-003 | medium | config | `php artisan serve` |
| S-005 | low | injection | `app/Users/InvalidUserId.php:19` |
| S-006 | low | config | `Cache-Control` |
| S-007 | low | injection | `app/Users/UserId.php:10` |
| S-008 | low | injection | `app/Providers/VersionServiceProvider.php:22` |
| S-010 | low | iac | `.github/workflows/php-laravel-versions.yml:33` |
| S-017 | informational | config | `concurrency` |

## Suggested Action

Fix each finding that still holds, or accept it in an ADR with the reason. Keep the shared users contract unchanged.

## Why Deferred

The review rated no finding above medium, and ADR-0004 limits the prototypes to local use. The human asked for the security backlog on 2026-12-10.
