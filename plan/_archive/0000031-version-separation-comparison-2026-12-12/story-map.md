---
title: "Story Map - 0000031-version-separation-comparison"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000031-version-separation-comparison

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Measure | Run the CLI and get one metrics row per prototype | US-001 | REQ-001 |
| Measure | Get a named error when a cited file is gone | US-001 | REQ-001 |
| Compare | Read the ranking with each criterion's rank | US-002 | REQ-002 |
| Compare | Read the cited evidence and the recommendation | US-002 | REQ-002 |
| Compare | Download the report | US-002 | REQ-002 |
| Govern | Run `--check` and fail on a stale document | US-003 | REQ-003 |
| Govern | Get the check in CI on each pull request | US-003 | REQ-003 |
| Measure | Time each prototype's start-up and tests | none | gap: out of scope |

## Gaps

- Runtime timing: the north star asks about separation and governance, not speed. Seven toolchains would also run in one job.
