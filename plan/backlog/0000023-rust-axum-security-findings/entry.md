---
title: "Backlog Entry: 0000023 - axum security findings"
summary: "The open findings from the 0000007 security review of rust-axum-versions."
status: "open"
priority: "medium"
theme: "security"
---
# Backlog Entry: 0000023 - axum security findings

**Source feature:** 0000007-rust-axum-versions

**Source phase:** P3

**Deferral source:** human request

**Date filed:** 2026-12-10

---

## Problem

The P3 security review of 0000007 left 9 findings open: S-001, S-002, S-003, S-004, S-005, S-007, S-008, S-011, S-012. The review is at `plan/_archive/0000007-rust-axum-versions-2026-12-10/security-report.md`. The table lists each open finding. The review holds the full text and the suggested mitigation.

| Finding | Severity | Category | First location named |
|---------|----------|----------|----------------------|
| S-001 | medium | config | `src/app.rs:49-51` |
| S-002 | medium | config | `Host` |
| S-003 | medium | availability | `src/app.rs:56` |
| S-004 | low | injection | `src/users/mod.rs:72` |
| S-005 | low | config | `X-Content-Type-Options: nosniff` |
| S-007 | low | iac | `build/discover.rs:17-18` |
| S-008 | low | iac | `build/discover.rs:11` |
| S-011 | low | iac | `.github/workflows/rust-axum-versions.yml:33` |
| S-012 | low | dependency | `api.osv.dev` |

## Suggested Action

Fix each finding that still holds, or accept it in an ADR with the reason. Keep the shared users contract unchanged.

## Why Deferred

The review rated no finding above medium, and ADR-0004 limits the prototypes to local use. The human asked for the security backlog on 2026-12-10.
