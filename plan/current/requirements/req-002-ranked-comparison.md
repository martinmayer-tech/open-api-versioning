---
title: "Requirement: REQ-002 - ranked comparison"
summary: "The tool ranks the prototypes by summed criterion ranks, and a document explains the ranking with one recommendation."
status: "draft"
version: "0.22.0"
---
# Requirement: REQ-002 - ranked comparison

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000031-version-separation-comparison
**Source:** US-002
**Priority:** must-have

## User Story

As an architect, I read a ranked comparison, so that I can pick the approach that is easiest to maintain and govern.

## Functional Requirements
- The tool ranks each criterion with shared lower ranks for ties, sums the ranks, and orders the prototypes by total (ADR-0037).
- A tie on the total goes to fewer add-a-version steps, then fewer central references, then name order.
- `docs/version-separation-comparison.md` holds the generated block, a section per criterion with citations, the limits of the method, and one recommendation.
- A downloadable report in the session scratchpad holds the same ranking.

## Acceptance Criteria
- [ ] AC-1: Rank sums
  - Given three prototypes with known measures
  - When the tool ranks them
  - Then each criterion rank and each total match the hand count
  - And ties share the lower rank
- [ ] AC-2: Tie-break
  - Given two prototypes with the same total
  - When the tool orders them
  - Then fewer add-a-version steps comes first
  - And on a further tie, fewer central references comes first
- [ ] AC-3: Document content
  - Given `docs/version-separation-comparison.md`
  - When a reader opens it
  - Then it holds the ranking, a section per criterion with citations, and one recommendation

## Dependencies
- REQ-001.
