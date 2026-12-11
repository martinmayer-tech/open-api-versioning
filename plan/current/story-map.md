---
title: "Story Map - 0000028-dotnet-aspnet-security"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000028-dotnet-aspnet-security

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read a user | Call a users route and get `nosniff` with no `Server` header | US-001 | REQ-001 |
| Read a user | Send a long bad id and get a short echo | US-001 | REQ-001 |
| Read a user | Send a foreign `Host` and get a 400 | US-002 | REQ-002 |
| Run the server | Start it on loopback | US-002 | REQ-002 |
| Run the server | Start it on a LAN address | none | gap: out of scope |
| Build in CI | Run on a pinned image and SDK band | US-003 | REQ-003 |

## Gaps

- LAN start: ADR-0004 keeps the prototype local, so the app refuses it.
