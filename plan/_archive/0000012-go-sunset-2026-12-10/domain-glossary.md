---
title: "Domain Glossary - 0000012-go-sunset"
summary: "Definitions of domain terms used within this feature."
status: "draft"
version: "0.10.0"
---
# Domain Glossary - 0000012-go-sunset

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000012-go-sunset
**Version:** 0.10.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Retiring version | A major version that declares a deprecation date and a sunset date. | Deprecated version | go-versions |
| Retirement | The type that holds both dates and formats the two headers. | Lifecycle | go-versions |
| Deprecation date | The time a version became deprecated. RFC 9745 sends it as `@` plus epoch seconds. | None | go-versions |
| Sunset date | The time a version is expected to stop responding. RFC 8594 sends it as an HTTP-date. | Retirement date | go-versions |
