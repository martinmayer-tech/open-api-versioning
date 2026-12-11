---
title: "Scope - 0000027-php-laravel-security"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "draft"
version: "0.18.0"
---
# Scope - 0000027-php-laravel-security

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000027-php-laravel-security
**Wave:** 1
**Version:** 0.18.0

## In Scope
- `nosniff` on every response, no `X-Powered-By`, and a 64-byte echo cap.
- An id pattern that rejects a trailing newline.
- An app `serve` command that refuses a host that is not loopback.
- A pinned runner, PHP minor, and Composer release, and a concurrency group that spares `main`.
- Tests and component docs.

## Out of Scope
- Auth and rate limits (ADR-0004).
- A check on a bare `php -S` start.
- Any change to the users contract, its message text included.

## Deferred
- None.
