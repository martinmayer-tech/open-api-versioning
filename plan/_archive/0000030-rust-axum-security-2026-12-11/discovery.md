---
title: "Discovery - 0000030-rust-axum-security"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000030-rust-axum-security

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/rust-axum-versions` exists, and the run changes it |
| Git pre-flight | `claude/zealous-feynman-l3fomx` starts at origin/main (PR #23) plus its merge record |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.20.0`. The component version is `0.8.0`.
- Source: backlog 0000023 lists 9 open findings from the 0000007 security review.
- Constraining ADRs: ADR-0004 (no auth), ADR-0018 (file-convention versions), ADR-0020 (OSV scan), ADR-0029 (the shared hardening baseline).
- Each finding still holds on `main`:
  - S-001: `listen_addr` returns the raw `ADDR`, and `bind` takes any address or host name.
  - S-002: any `Host` value, none, two, or an absolute-form target gets a 200.
  - S-003: `axum::serve` sets no header read timeout and no connection cap.
  - S-004: `ErrorBody::invalid_id` echoes the raw id with no length cap.
  - S-005: no response carries `nosniff`.
  - S-007: `discover` accepts a symlink or a folder named `vN.rs`.
  - S-008: `discover` drops a misnamed version file with no warning.
  - S-011: both jobs run on `ubuntu-latest`, and the checkout comment names `v4`. `cancel-in-progress` is true on `main`. The cache saves on every branch.
  - S-012: the OSV scan runs only when the workflow runs.
- The workflow pins Rust `1.100`, so rustup installs the newest 1.100 patch. The build host has 1.100.1.
- Baseline: pending.
