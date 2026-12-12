---
title: "Domain Glossary - 0000031-version-separation-comparison"
summary: "Definitions of domain terms used within this feature."
status: "draft"
version: "0.22.0"
---
# Domain Glossary - 0000031-version-separation-comparison

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000031-version-separation-comparison
**Version:** 0.22.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Version folder | The folder or file that holds one major version's code, such as `v1/` or `v1.rs`. | Version module | version-separation-metrics |
| Central reference | A code line outside every version folder that names a version, such as `v1`. | None | version-separation-metrics |
| Wiring file | A file outside the version folders that finds, registers, or mounts version modules. | Discovery code | version-separation-metrics |
| Guard kind | One of three test proofs: a new version joins with no central edit, versions stay apart, or a bad name fails loudly. | Guard rail | version-separation-metrics |
| Rank sum | The sum of a prototype's ranks across the six criteria. Lower is better. | Total | version-separation-metrics |
| Evidence manifest | `evidence.json`, which lists each prototype's cited facts. | None | version-separation-metrics |
| Generated block | The text between the metrics markers in the comparison document. | None | version-separation-metrics |
