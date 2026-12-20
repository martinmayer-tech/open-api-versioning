---
title: "Story Map - 0000035-code-review-sweep"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000035-code-review-sweep

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Review | Run one reviewer per component in one parallel batch | US-001 | REQ-001 |
| Review | Read verified findings with evidence and a coverage figure | US-001 | REQ-001 |
| Review | Pick up one backlog entry in each improvement row | US-001 | REQ-001 |
| Govern | Read the shared rules for rows 24 to 31 | US-002 | REQ-002 |
| Track | Compare coverage and finding counts on one page | US-003 | REQ-003 |
| Track | Run a whole-repo static analysis tool in CI | none | gap: out of scope |

## Gaps

- Whole-repo static analysis in CI: each improvement row decides its own linter under ADR-0038. One shared tool across seven languages has no clear fit.
