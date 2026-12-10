---
title: "Story Map - 0000013-php-laravel-sunset"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000013-php-laravel-sunset

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read a user | Call a v1 route and see the retirement dates | US-001 | REQ-001 |
| Read a user | Call v2 and see no retirement headers | US-001 | REQ-001 |
| Retire a version | Add a `retirement.php` to a version's own folder | US-002 | REQ-002 |
| Retire a version | Point clients at a notice page | none | gap: out of scope |

## Gaps

- Notice page: ADR-0021 drops the `Link` header, because no notice page exists.
