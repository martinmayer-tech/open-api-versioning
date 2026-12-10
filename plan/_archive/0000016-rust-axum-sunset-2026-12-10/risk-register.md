---
title: "Risk Register - 0000016-rust-axum-sunset"
summary: "Technical, operational, and security risks with their mitigations."
status: "draft"
version: "0.14.0"
---
# Risk Register - 0000016-rust-axum-sunset

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000016-rust-axum-sunset
**Version:** 0.14.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A test that reads the clock breaks after the sunset date. | medium | low | Tests pin the literal header values. | open |
| R-002 | technical | A loose prefix match gives `/api/v10/` the v1 headers. | low | low | The middleware matches the prefix `/api/vN/` with its slash, so `/api/v10/` does not match `/api/v1/`. A test checks it. | open |
| R-003 | technical | An error path skips the header step, so a v1 error lacks the headers. | medium | low | Tests check the 404 and 400 responses. | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | crates.io stays reachable from the build host and CI. | No install, no tests. | open |
