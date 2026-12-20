---
title: "Domain Glossary - 0000042-rust-axum-improvement"
summary: "Definitions of domain terms used within this feature."
status: "draft"
version: "0.30.0"
---
# Domain Glossary - 0000042-rust-axum-improvement

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000042-rust-axum-improvement
**Version:** 0.30.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Version file | A file `src/versions/v` then 1 to 9 then digits `.rs`, which holds one version's routes. | None | rust-axum-improvement |
| Host allowlist | The host names the app serves: `localhost`, `127.0.0.1`, and `[::1]`. | None | rust-axum-improvement |
| Connection cap | The most connections `serve` holds open at once, 256 by default. | None | rust-axum-improvement |
