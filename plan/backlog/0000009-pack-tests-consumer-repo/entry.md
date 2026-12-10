---
title: "Backlog Entry: 0000009 - Pack tests fail in a consumer repo"
summary: "Three pack self-tests assume the pack source repo and fail the pack-tests CI job here."
status: "open"
priority: "high"
theme: "pipeline"
---
# Backlog Entry: 0000009 - Pack tests fail in a consumer repo

**Source feature:** 0000001-python-fastapi-versions

**Source phase:** P4

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-10

---

## Problem

The `pack-tests` CI job fails 3 of 225 tests on `main` and on every PR:

- `req-009-pack-tests` expects `baselineCommand` to run the pack suite.
- `req-001-response-cut` expects that command to use `--test-reporter=tap`.
- `req-001-deleted-branch-reset` reads `docs/adr/0008-session-branches.md`, a pack source repo ADR.

The human approved the merge of PR #1 with these 3 inherited failures.

## Suggested Action

Make the 3 tests skip outside the pack source repo, or scope the `pack-tests` job to the pack source repo. Fix it in the pack upstream and re-sync, so every later PR gets a green `pack-tests` check.
