---
title: "Story Map - 0000005-dotnet-aspnet-versions"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000005-dotnet-aspnet-versions

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read a user | Call `/api/v1/users/{id}` and get the v1 shape | US-001 | REQ-001 |
| Read a user | Call `/api/v2/users/{id}` and get the v2 shape | US-002 | REQ-002 |
| Read a user | Get a 404 error body for an unknown id | US-001, US-002 | REQ-001, REQ-002 |
| Add a version | Add a controller in namespace `Api.Versions.VN` and see `/api/vN/` served | US-003 | REQ-003 |
| Add a version | Replace the shared service once for every version in a test | US-003 | REQ-003 |
| Retire a version | Mark a version deprecated with headers | none | gap: out of scope |
| Browse the contract | Open an OpenAPI UI or Swagger | none | gap: out of scope |

## Gaps

- Retire a version: backlog 0000008 holds it.
- Browse the contract: the north star asks for minimum logic, so the contract lives in the component docs.
