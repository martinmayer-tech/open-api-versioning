---
title: "Story Map - 0000025-typescript-nestjs-security"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000025-typescript-nestjs-security

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read a user | Call a users route and get `nosniff` with no banner | US-001 | REQ-001 |
| Read a user | Send an out-of-range id and get 400 | US-001 | REQ-001 |
| Build in CI | Install with no package scripts | US-002 | REQ-002 |
| Build in CI | Run on a pinned image with a version check | US-002 | REQ-002 |
| Harden headers | Add the full `helmet` set | none | gap: out of scope |

## Gaps

- `helmet`: two headers cover the findings, so the run adds no dependency.
