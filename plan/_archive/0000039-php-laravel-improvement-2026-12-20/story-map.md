---
title: "Story Map - 0000039-php-laravel-improvement"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000039-php-laravel-improvement

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Maintain | Install patched packages and pass the audit | US-001 | REQ-001 |
| Call v1 | Get retirement headers on a malformed URL | US-002 | REQ-002 |
| Protect | Reject a foreign Host header | US-003 | REQ-003 |
| Maintain | Trust the serve guard and CI | US-004 | REQ-004 |
| Protect | Restrict CORS on api routes | none | gap: out of scope |

## Gaps

- CORS `*` on `api/*`: ADR-0010 accepts it, and the host check already stops a rebinding page.
