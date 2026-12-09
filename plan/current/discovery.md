---
title: "Discovery - 0000001-python-fastapi-versions"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000001-python-fastapi-versions

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `greenfield` |
| Detection signal | `no plan/_archive/, src/ holds only README.md` |
| Git pre-flight | `claude/zealous-feynman-l3fomx, single push branch. origin holds no main branch, and the default branch is claude/zealous-feynman-l3fomx` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Greenfield

- Repo instructions (`ravintio-overrides/instructions/`): None. The folder does not exist.
- Version baseline: `0.1.0`
- Toolchain on the build host: Python 3.13, Node 22, Go, Java with Maven and Gradle, Rust, Ruby, and PHP 8.3 with Composer. PyPI is reachable. The .NET SDK is absent and the network policy blocks its download host.
- Backlog: no entries.
- `product.yml`: absent. `gate-write` blocks its creation before design confirmation.
