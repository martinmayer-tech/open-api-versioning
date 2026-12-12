---
title: "Risk Register - 0000031-version-separation-comparison"
summary: "Technical, operational, and security risks with their mitigations."
status: "draft"
version: "0.22.0"
---
# Risk Register - 0000031-version-separation-comparison

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000031-version-separation-comparison
**Version:** 0.22.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | A manual fact in `evidence.json` goes stale while its path still exists. | medium | medium | The document lists each manual fact with its citation for review. | open |
| R-002 | technical | One criterion dominates the ranking. | medium | low | Rank sums cap each criterion's sway. The document shows each rank. | open |
| R-003 | technical | The line comment filter counts a docstring or block comment body as code. | medium | low | Unit tests cover each marker. The document states the limit. | open |
| R-004 | operational | A prototype change fails `--check` in an unrelated pull request. | medium | low | The failure names the document, and `--write` fixes it in one step. | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | Static measures stand in for maintenance cost. | The ranking misses a run-time cost. | open |
| A-002 | GitHub serves the `ubuntu-26.04` image. | The job fails to start. | open |
