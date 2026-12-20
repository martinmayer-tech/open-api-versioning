---
title: "Domain Glossary - 0000038-go-improvement"
summary: "Definitions of domain terms used within this feature."
status: "draft"
version: "0.27.0"
---
# Domain Glossary - 0000038-go-improvement

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000038-go-improvement
**Version:** 0.27.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Version package | A package under `internal/versions` named `v` then 1 to 9 then digits, which registers a factory in `init()`. | None | go-improvement |
| Host allowlist | The host names the app serves: `localhost`, `127.0.0.1`, and `[::1]`. | None | go-improvement |
| Canonical id | A decimal id from 1 to 2147483647 with no sign or leading zero. | None | go-improvement |
