---
title: "Risk Register - 0000026-go-security"
summary: "Technical, operational, and security risks with their mitigations."
status: "draft"
version: "0.17.0"
---
# Risk Register - 0000026-go-security

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000026-go-security
**Version:** 0.17.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | The binary test needs `go build` at test time. | low | low | It builds into a temp folder with the test toolchain. | open |
| R-002 | technical | The echo cap splits a multi-byte character. | medium | low | `%q` escapes invalid bytes, so the JSON stays valid. | open |
| R-003 | security | A planted `vN` package runs its `init()` at start. | low | medium | Code review on every change. ADR-0032 accepts it. | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | The Go module proxy stays reachable from CI. | No `govulncheck` run. | open |
