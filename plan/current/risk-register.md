---
title: "Risk Register - 0000012-go-sunset"
summary: "Technical, operational, and security risks with their mitigations."
status: "draft"
version: "0.10.0"
---
# Risk Register - 0000012-go-sunset

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000012-go-sunset
**Version:** 0.10.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A test that reads the clock breaks after the sunset date. | medium | low | Tests pin the literal header values. | open |
| R-002 | technical | A loose prefix match gives `/api/v10/` the v1 headers. | low | low | Each version's own handler adds the headers, so `/api/v10/` never reaches v1's wrapper. A test checks it. | open |
| R-003 | technical | An error path skips the header step, so a v1 error lacks the headers. | medium | low | Tests check the 404 and 400 responses. | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | The Go module proxy stays reachable from the build host and CI. | No install, no tests. | open |
