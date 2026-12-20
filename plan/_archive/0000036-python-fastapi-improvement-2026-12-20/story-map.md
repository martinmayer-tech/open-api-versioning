---
title: "Story Map - 0000036-python-fastapi-improvement"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000036-python-fastapi-improvement

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Protect | Reject a foreign Host header | US-001 | REQ-001 |
| Protect | Keep security headers on a 500 | US-001 | REQ-001 |
| Add a version | See start-up fail on a misnamed or broken package | US-002 | REQ-002 |
| Govern | Prove each version loads alone | US-003 | REQ-003 |
| Maintain | Run ruff and mypy in CI | US-004 | REQ-004 |
| Govern | Refresh the guard evidence in evidence.json | none | gap: out of scope |

## Gaps

- Guard evidence in `evidence.json`: the metrics component owns it, so row 31 refreshes it.
