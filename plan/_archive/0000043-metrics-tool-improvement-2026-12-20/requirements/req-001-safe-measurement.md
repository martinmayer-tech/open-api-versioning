---
title: "Requirement: REQ-001 - safe measurement"
summary: "A malformed manifest, a cited path outside the root, or a symlink fails loudly or is skipped by one rule."
status: "draft"
version: "0.31.0"
---
# Requirement: REQ-001 - safe measurement

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000043-metrics-tool-improvement
**Source:** US-001
**Priority:** must-have

## User Story

As a maintainer, I trust that a malformed manifest or a symlink fails loudly instead of changing the numbers.

## Functional Requirements
- The tool normalises each cited path once, so a trailing slash measures the same as none.
- The walk skips every symlink, and a cited path outside the repo root fails with the entry id.
- A validator names the entry and the field for a missing field, an overlapping source root, or a line range outside its file.

## Acceptance Criteria
- [ ] AC-1: Trailing slash
  - Given evidence that cites a version folder with a trailing slash
  - When the tool measures it
  - Then the figures match the same folder without the slash
- [ ] AC-2: Symlinks and outside paths
  - Given a source root with a symlinked file and an entry that cites `../outside`
  - When the tool measures them
  - Then it skips the symlink
  - And it fails on the outside path and names the entry
- [ ] AC-3: Malformed manifest
  - Given an entry with no `sourceRoots`
  - When the tool loads it
  - Then it fails with a message that names the entry and the field

## Dependencies
- None.
