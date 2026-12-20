---
title: "Requirement: REQ-002 - clear CLI"
summary: "A bad flag gets a one-line message, `--check` never writes, and the markers match either line ending."
status: "draft"
version: "0.31.0"
---
# Requirement: REQ-002 - clear CLI

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000043-metrics-tool-improvement
**Source:** US-002
**Priority:** must-have

## User Story

As a maintainer, I get a one-line error for a bad flag and a read-only `--check`.

## Functional Requirements
- An unknown flag, a positional argument, or a missing value prints one line and a usage line, then exits 1.
- `--check` with `--write` exits 1 and writes nothing.
- The block markers match with LF or CRLF line endings, and a symlinked CLI still runs.

## Acceptance Criteria
- [ ] AC-1: Unknown flag
  - Given the CLI
  - When a caller passes `--bogus`
  - Then it exits 1 with a one-line message and no stack trace
- [ ] AC-2: Check and write
  - Given the CLI and a document
  - When a caller passes `--check --write`
  - Then it exits 1 and the document stays unchanged
- [ ] AC-3: CRLF document
  - Given a current document with CRLF line endings
  - When a caller runs `--check`
  - Then it exits 0

## Dependencies
- None.
