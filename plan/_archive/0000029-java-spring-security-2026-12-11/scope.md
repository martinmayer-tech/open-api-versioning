---
title: "Scope - 0000029-java-spring-security"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "draft"
version: "0.20.0"
---
# Scope - 0000029-java-spring-security

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000029-java-spring-security
**Wave:** 1
**Version:** 0.20.0

## In Scope
- `nosniff` on every response and a 64-byte echo cap.
- A host filter for local names and an address check at start.
- Tomcat 11.0.30, a pinned runner, a weekly scan, and a concurrency group that spares `main`.
- A convention test that counts every versioned handler, and the full alias rule in the docs.

## Out of Scope
- Auth and rate limits (ADR-0004).
- A LAN opt-in.
- A strict version parser.
- Any change to the users contract.

## Deferred
- None.
