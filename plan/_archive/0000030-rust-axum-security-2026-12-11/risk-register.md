---
title: "Risk Register - 0000030-rust-axum-security"
summary: "Technical, operational, and security risks with their mitigations."
status: "draft"
version: "0.21.0"
---
# Risk Register - 0000030-rust-axum-security

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000030-rust-axum-security
**Version:** 0.21.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | Serving through hyper directly drops an axum serve feature the app relies on. | low | medium | The live server tests run through `serve()`. | open |
| R-002 | operational | The connection cap blocks the suite's parallel clients. | low | low | 256 permits exceed any test's load. | open |
| R-003 | security | hyper's header timeout misses a connection that sends nothing. | medium | medium | A test opens a silent connection and waits for the close. | open |
| R-004 | technical | The echo cap splits a multi-byte character. | medium | low | The cap counts whole characters. A test covers it. | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | crates.io stays reachable from CI. | No build and no scan. | open |
| A-002 | GitHub serves the `ubuntu-26.04` image. | The jobs fail to start. | open |
