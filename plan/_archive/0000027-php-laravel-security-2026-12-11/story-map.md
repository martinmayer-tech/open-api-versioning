---
title: "Story Map - 0000027-php-laravel-security"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000027-php-laravel-security

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read a user | Call a users route and get `nosniff` | US-001 | REQ-001 |
| Read a user | Send a long or newline id and get a 400 with a short echo | US-001 | REQ-001 |
| Run the server | Start it through `artisan serve` on loopback | US-002 | REQ-002 |
| Run the server | Start it with a bare `php -S` | none | gap: out of scope |
| Build in CI | Run on a pinned image, PHP minor, and Composer release | US-003 | REQ-003 |

## Gaps

- Bare `php -S` start: it bypasses Laravel, so no app code can check it. The README warning covers it.
