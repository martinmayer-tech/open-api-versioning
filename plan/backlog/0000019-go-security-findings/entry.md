---
title: "Backlog Entry: 0000019 - Go security findings"
summary: "The open findings from the 0000003 security review of go-versions."
status: "open"
priority: "medium"
theme: "security"
---
# Backlog Entry: 0000019 - Go security findings

**Source feature:** 0000003-go-versions

**Source phase:** P3

**Deferral source:** human request

**Date filed:** 2026-12-10

---

## Problem

The P3 security review of 0000003 left 7 findings open: S-002, S-004, S-005, S-006, S-007, S-008, S-012. The review is at `plan/_archive/0000003-go-versions-2026-12-10/security-report.md`. The table lists each open finding. The review holds the full text and the suggested mitigation.

| Finding | Severity | Category | First location named |
|---------|----------|----------|----------------------|
| S-002 | medium | config | `cmd/server/main.go:15-18` |
| S-004 | low | injection | `internal/users/users.go:58` |
| S-005 | low | config | `internal/users/users.go:79-80` |
| S-006 | low | injection | `internal/genversions/genversions.go:20-36` |
| S-007 | low | dependency | `.github/workflows/go-versions.yml:73` |
| S-008 | low | iac | `.github/workflows/go-versions.yml:33` |
| S-012 | informational | config | `concurrency` |

## Suggested Action

Fix each finding that still holds, or accept it in an ADR with the reason. Keep the shared users contract unchanged.

## Why Deferred

The review rated no finding above medium, and ADR-0004 limits the prototypes to local use. The human asked for the security backlog on 2026-12-10.
