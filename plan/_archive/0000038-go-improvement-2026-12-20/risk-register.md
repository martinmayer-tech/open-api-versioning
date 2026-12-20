---
title: "Risk Register - 0000038-go-improvement"
summary: "Technical, operational, and security risks with their mitigations."
status: "draft"
version: "0.27.0"
---
# Risk Register - 0000038-go-improvement

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000038-go-improvement
**Version:** 0.27.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | The id rule changes the 400 text for `+1` and `001`. | high | low | The contract docs, the spec, and the tests change with it. | open |
| R-002 | technical | A server timeout cuts a slow test. | low | low | The timeouts sit far above the p95 target. | open |
| R-003 | security | An absolute-form target carries a foreign authority past a `Host` header check. | medium | medium | The wrapper checks `r.Host`, which Go sets from the target, and a test sends one. | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | `go list -deps` runs offline for a module with no dependency. | The isolation test needs a `go/parser` walk instead. | open |
