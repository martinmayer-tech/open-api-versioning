---
title: "Risk Register - 0000003-go-versions"
summary: "Technical, operational, and security risks with their mitigations."
status: "draft"
version: "0.3.0"
---
# Risk Register - 0000003-go-versions

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md) (updated by any agent that identifies a new risk)
**Feature:** 0000003-go-versions
**Version:** 0.3.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A developer adds a `vN` package and forgets `go generate`, so the binary never imports it. | medium | medium | A test compares `all_gen.go` with fresh generator output, and CI runs it. | open |
| R-002 | operational | The host blocks `go.dev`, so the agent can't confirm the latest Go release. | high | low | Occurred: CI failed on Go 1.24. P4 read the toolchain list from the module proxy and moved to Go 1.27. CI takes Go from `go.mod`. | open |
| R-003 | security | The Go standard library gains a known vulnerability. | low | medium | Run `govulncheck ./...` in P3 and in CI. | mitigated |
| R-004 | technical | The generator imports any `internal/versions/vN/` folder, so a stray folder becomes a live version. | low | low | The name rule requires `v` plus digits, and `Register` panics on a bad or duplicate name. | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | The Go module proxy stays reachable from CI for `govulncheck`. | No vulnerability scan in CI. | open |
