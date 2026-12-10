---
title: "Backlog Entry: 0000017 - FastAPI security findings"
summary: "The open findings from the 0000001 security review of python-fastapi-versions."
status: "open"
priority: "medium"
theme: "security"
---
# Backlog Entry: 0000017 - FastAPI security findings

**Source feature:** 0000001-python-fastapi-versions

**Source phase:** P3

**Deferral source:** human request

**Date filed:** 2026-12-10

---

## Problem

The P3 security review of 0000001 left 7 findings open: S-002, S-004, S-005, S-006, S-007, S-008, S-009. The review is at `plan/_archive/0000001-python-fastapi-versions-2026-12-10/security-report.md`. The table lists each open finding. The review holds the full text and the suggested mitigation.

| Finding | Severity | Category | First location named |
|---------|----------|----------|----------------------|
| S-002 | medium | dependency | `requirements.lock` |
| S-004 | medium | dependency | `see the review` |
| S-005 | low | config | `.github/workflows/python-fastapi-versions.yml:31-34` |
| S-006 | low | config | `concurrency` |
| S-007 | low | data-exposure | `app/main.py:41` |
| S-008 | low | injection | `id: int` |
| S-009 | low | config | `--reload` |

## Suggested Action

Fix each finding that still holds, or accept it in an ADR with the reason. Keep the shared users contract unchanged.

## Why Deferred

The review rated no finding above medium, and ADR-0004 limits the prototypes to local use. The human asked for the security backlog on 2026-12-10.
