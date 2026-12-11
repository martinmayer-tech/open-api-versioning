---
title: "ADR 0033: Laravel security findings fixed by a loopback serve check, nosniff, an echo cap, a strict id pattern, and a pinned toolchain"
summary: "The Laravel prototype refuses a non-loopback serve host, sends nosniff, caps the echoed id, and rejects a trailing newline. CI pins its runner, PHP minor, and Composer release. The planted-routes point stays accepted."
status: "proposed"
component: "php-laravel-versions"
version: "0.18.0"
---
# ADR-0033 - Laravel security findings fixed by a loopback serve check, nosniff, an echo cap, a strict id pattern, and a pinned toolchain

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000027-php-laravel-security
**Component:** php-laravel-versions
**Decided by:** agent
**Date:** 2026-12-11T03:10:18Z

## Context

Backlog 0000020 lists 7 open findings from the 0000004 security review. ADR-0029 sets the shared baseline. Each finding still holds on `main`.

## Decision

| Finding | Outcome | How |
|---------|---------|-----|
| S-003 | fixed | An app `serve` command replaces the framework one. It exits with status 2 on a host that is not loopback. A bare `php -S` start bypasses Laravel, so the README warning covers it. |
| S-005 | fixed | The `INVALID_ID` message quotes at most 64 bytes of the id, cut on a UTF-8 boundary, then `...`. |
| S-006 | fixed | A global middleware sets `nosniff` and removes `X-Powered-By` on every response. |
| S-007 | fixed | `UserId` matches `/^[0-9]{1,18}\z/`. The message text and leading zeros stay, because every prototype shares them. |
| S-008 | accepted | A planted `V*/routes.php` needs write access to the source tree. Code review covers it, as for any other code. |
| S-010 | fixed | The job runs on `ubuntu-26.04` with PHP 8.3 and Composer 2.11.4, and a step checks both. The checkout comment names `v4.4.0`. |
| S-017 | fixed | `cancel-in-progress` is false on `main`. |

`setup-php` installs the newest patch of a PHP minor, so CI pins the minor and checks it. The newest patch also carries the newest security fixes.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| A warning on a non-loopback bind | Allows a demo on a LAN | Opens the app with no auth | ADR-0029 refuses a non-loopback bind |
| A request check on `SERVER_ADDR` | Also covers a bare `php -S` start | Adds work to each request, and the server still listens | The serve check stops the bind itself |
| Change the message to "not a valid id" | Clearer for a 19-digit id | Changes the shared contract | ADR-0029 keeps the contract |

## Consequences

**Positive:**
- No finding of 0000004 stays open.
- A run on `main` always gets its `composer audit` result.

**Negative:**
- A developer can't serve the prototype on a LAN through `artisan serve`, even on purpose.

**Risks:**
- A planted `V*/routes.php` still runs at boot. Code review is the only check against it.
- A bare `php -S 0.0.0.0` start still binds every interface.

## Related ADRs

- ADR-0004 - related-to
- ADR-0029 - implements
