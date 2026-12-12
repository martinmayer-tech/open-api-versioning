---
title: "Discovery - 0000031-version-separation-comparison"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000031-version-separation-comparison

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/` holds 21 runs, and the seven prototypes sit in `src/` |
| Git pre-flight | `claude/zealous-feynman-l3fomx` starts at origin/main (PR #25) plus the goal commit `783d82e` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.21.0`. `docs/about.md` does not exist.
- Prior features: 0000001 to 0000007 built the seven prototypes. 0000010 to 0000016 added retirement headers. 0000024 to 0000030 closed the security findings.
- Constraining ADRs: ADR-0002, 0006, 0008, 0010, 0012, 0015, and 0018 set each prototype's version mechanism. ADR-0021 to 0028 set retirement. ADR-0029 to 0036 set the security baseline.
- Source: the third north-star extension asks for a ranked comparison of the seven prototypes, delivered in the repo and as a download.
- Backlog: none open.
- Code outside the version folders that names a version, comments excluded: only `src/go-versions/internal/versions/all/all_gen.go`, a generated import list.
- Convention fixtures exist for a third version in `dotnet-aspnet-versions` (`Api.Tests/Fixtures/V3`) and `java-spring-versions` (`src/test/java/probe/versions/v3`).
- Repo instructions (`ravintio-overrides/instructions/`): none.
- Baseline: pending.
