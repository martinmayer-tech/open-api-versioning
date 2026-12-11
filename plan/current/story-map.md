---
title: "Story Map - 0000030-rust-axum-security"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000030-rust-axum-security

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read a user | Call a users route and get `nosniff` | US-001 | REQ-001 |
| Read a user | Send a long bad id and get a short echo | US-001 | REQ-001 |
| Read a user | Send a foreign `Host` and get a 400 | US-002 | REQ-002 |
| Run the server | Start it on loopback | US-002 | REQ-002 |
| Run the server | Hold a slow connection open | US-002 | REQ-002 |
| Run the server | Start it on a LAN address | none | gap: out of scope |
| Add a version | Add a version file | US-003 | REQ-003 |
| Build in CI | Run on a pinned image and rescan each week | US-003 | REQ-003 |

## Gaps

- LAN start: ADR-0004 keeps the prototype local, so the app refuses it.
