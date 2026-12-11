---
title: "Scope - 0000030-rust-axum-security"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "draft"
version: "0.21.0"
---
# Scope - 0000030-rust-axum-security

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000030-rust-axum-security
**Wave:** 1
**Version:** 0.21.0

## In Scope
- `nosniff` on every response and a 64-byte echo cap.
- An address check at start, a host filter, a header read timeout, and a connection cap.
- Regular files only in discovery, and a build warning for a misnamed version file.
- A pinned runner, a weekly scan, a cache that saves on `main` only, and a concurrency group that spares `main`.

## Out of Scope
- Auth and rate limits (ADR-0004).
- A LAN opt-in.
- TLS and request logging.
- Any change to the users contract.

## Deferred
- None.
