---
title: "Story Map - 0000042-rust-axum-improvement"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000042-rust-axum-improvement

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Protect | Reject a foreign Host header with a JSON 400 | US-001 | REQ-001 |
| Protect | Reject a port outside 1 to 65535 | US-001 | REQ-001 |
| Govern | Stop the build on a misnamed version file | US-002 | REQ-002 |
| Govern | Prove each version uses no other | US-002 | REQ-002 |
| Serve | Hold at most the connection cap | US-003 | REQ-003 |
| Govern | Read current docs and main-only CI | US-004 | REQ-004 |
| Govern | Refresh the guard evidence in evidence.json | none | gap: out of scope |

## Gaps

- Guard evidence in `evidence.json`: the metrics component owns it, so row 31 refreshes it.
