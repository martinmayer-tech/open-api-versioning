---
title: "Requirement: REQ-003 - server tests"
summary: "Tests cover the connection cap, the bind failure, and the default timeout wrapper."
status: "draft"
version: "0.30.0"
---
# Requirement: REQ-003 - server tests

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000042-rust-axum-improvement
**Source:** US-003
**Priority:** should-have

## User Story

As a maintainer, I rely on tests for the connection cap, the bind failure, and the default timeout, so a server loop regression fails.

## Functional Requirements
- `serve_with` takes the connection cap, and `serve` passes 256.
- A test fills a small cap and sees the next connection wait until one closes.
- A test runs the binary on a taken port and sees exit 1 with `cannot bind`.

## Acceptance Criteria
- [ ] AC-1: Connection cap
  - Given a server with a cap of two
  - When a client holds two connections open and opens a third
  - Then the third gets no answer until one of the two closes
- [ ] AC-2: Bind failure
  - Given a port that another socket holds
  - When the binary starts with that `ADDR`
  - Then it exits 1 and prints `cannot bind`

## Dependencies
- None.
