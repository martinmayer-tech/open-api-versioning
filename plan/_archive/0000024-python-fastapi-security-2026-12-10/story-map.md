---
title: "Story Map - 0000024-python-fastapi-security"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000024-python-fastapi-security

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read a user | Call a users route and get `nosniff` | US-001 | REQ-001 |
| Read a user | Send an out-of-range id and get 422 | US-001 | REQ-001 |
| Browse the API | Open `/docs` and get 404 | US-001 | REQ-001 |
| Run the app | Start it on loopback | US-002 | REQ-002 |
| Run the app | Start it on a LAN address | none | gap: out of scope |
| Build in CI | Install hashed locks and scan them | US-003 | REQ-003 |

## Gaps

- LAN start: ADR-0004 keeps the prototype local, so the launcher refuses it.
