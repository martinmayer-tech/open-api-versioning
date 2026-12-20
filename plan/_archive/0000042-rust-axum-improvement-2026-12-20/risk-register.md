---
title: "Risk Register - 0000042-rust-axum-improvement"
summary: "Technical, operational, and security risks with their mitigations."
status: "draft"
version: "0.30.0"
---
# Risk Register - 0000042-rust-axum-improvement

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000042-rust-axum-improvement
**Version:** 0.30.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A build failure on a misnamed file blocks a helper file in `src/versions`. | low | low | The check flags only names with v and a digit. | open |
| R-002 | technical | The cap test waits on timing and fails on a slow runner. | medium | low | The test bounds each wait and checks order, not speed. | open |
| R-003 | security | The JSON 400 echoes request data. | low | medium | The body is a fixed string, and a test compares it byte for byte. | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | A test can fill a cap of two connections and see the third wait. | The test bounds the wait instead. | open |
