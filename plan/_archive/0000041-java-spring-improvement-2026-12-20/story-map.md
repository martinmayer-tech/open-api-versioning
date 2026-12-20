---
title: "Story Map - 0000041-java-spring-improvement"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000041-java-spring-improvement

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Route | Get 404 for an overflowing version | US-001 | REQ-001 |
| Route | Get the right headers on encoded and dot-segment paths | US-001 | REQ-001 |
| Protect | Reject a foreign Host header on every request form | US-002 | REQ-002 |
| Govern | Prove each version uses no other | US-003 | REQ-003 |
| Govern | Read current docs and main-only CI | US-004 | REQ-004 |
| Govern | Refresh the guard evidence in evidence.json | none | gap: out of scope |

## Gaps

- Guard evidence in `evidence.json`: the metrics component owns it, so row 31 refreshes it.
