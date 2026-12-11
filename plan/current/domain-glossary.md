---
title: "Domain Glossary - 0000030-rust-axum-security"
summary: "Definitions of domain terms used within this feature."
status: "draft"
version: "0.21.0"
---
# Domain Glossary - 0000030-rust-axum-security

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000030-rust-axum-security
**Version:** 0.21.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Listen address | The `ADDR` socket address that the binary binds. | Bind address | rust-axum-versions |
| Loopback host | `localhost`, or an IP in `127.0.0.0/8` or `::1`. | Local host | rust-axum-versions |
| Echo cap | The 64-byte limit on the id that an `INVALID_ID` message quotes. | None | rust-axum-versions |
| Header read timeout | The time a connection has to send a full header block before the server closes it. | None | rust-axum-versions |
| Misnamed version file | A `v*.rs` or `V*.rs` name in `src/versions` that fails the `vN.rs` rule. | None | rust-axum-versions |
