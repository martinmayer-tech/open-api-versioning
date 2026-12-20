---
title: "Discovery - 0000041-java-spring-improvement"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000041-java-spring-improvement

> Created at the start of discovery (P0). Raw findings only. Decisions belong in `design.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/` holds 28 runs beside eight components in `src/` |
| Git pre-flight | `claude/zealous-feynman-l3fomx` starts at origin/main a08dc84, PR 33 merged |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.28.0`. Next minor: `0.29.0`.
- Prior features: row 6 built the Spring Boot prototype. ADR-0035 closed its security findings. Row 23 reviewed it.
- Constraining ADRs: ADR-0004, ADR-0015, ADR-0021, ADR-0027, ADR-0029, ADR-0035, ADR-0037, ADR-0038, ADR-0040, ADR-0043.
- Data ownership: `java-spring-versions` owns its in-memory seed users. `version-separation-metrics` owns `evidence.json`.
- A live probe on 127.0.0.1 found:
  - Tomcat answers 400 to two `Host` headers and to an absolute-form target that disagrees with `Host`.
  - `OPTIONS *` with `Host: evil.example` gets 200, so it never reaches `LocalOnlyFilter`.
  - `/api/v1/../v2/users/1` gets 404 with the v1 `Deprecation` header, because the filter reads the raw path.
  - `/api/v99999999999999999999/users/1` gets 500, and `/api/v%31/users/1` gets 404 with v1 headers, as JAVA-01 and JAVA-02 report.
  - A foreign `Host` gets an empty 400. FastAPI, NestJS, Go, and ASP.NET Core send a JSON `HOST_NOT_ALLOWED` body.
- `evidence.json` lists no Spring Boot isolation guard and no bad-name guard. A controller in `versions.v01` maps as version `01`.
- Repo instructions: None.
- Backlog pickup: 0000049 serves this row, so the brief pulls it in. The other two entries serve later rows.
- Baseline: passed at 2026-12-20T21:12:46Z. Output: `/tmp/claude-0/s/572534827729/scratchpad/base41.txt`.
