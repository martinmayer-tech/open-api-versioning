---
title: "Story Map - 0000015-java-spring-sunset"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000015-java-spring-sunset

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read a user | Call a v1 route and see the retirement dates | US-001 | REQ-001 |
| Read a user | Call v2 and see no retirement headers | US-001 | REQ-001 |
| Retire a version | Declare a `VersionRetirement` bean in a version's own files | US-002 | REQ-002 |
| Retire a version | Point clients at a notice page | none | gap: out of scope |

## Gaps

- Notice page: ADR-0021 drops the `Link` header, because no notice page exists.
