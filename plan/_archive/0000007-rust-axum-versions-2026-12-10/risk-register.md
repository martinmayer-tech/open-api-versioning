---
title: "Risk Register - 0000007-rust-axum-versions"
summary: "Technical, operational, and security risks with their mitigations."
status: "draft"
version: "0.7.0"
---
# Risk Register - 0000007-rust-axum-versions

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md) (updated by any agent that identifies a new risk)
**Feature:** 0000007-rust-axum-versions
**Version:** 0.7.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | `build.rs` skips a version file with a bad name, such as `v01.rs` or `V3.rs`, with no message. | medium | low | A test checks the discovery rule against good and bad names. The component docs state the rule. An oversized or non-UTF-8 name also drops out with no message (S-008). | open |
| R-002 | technical | A version file without a `Version` type fails the build with a compiler error that names the generated file. | medium | low | The component docs state the convention. ADR-0018 records it. | open |
| R-003 | technical | Cargo reruns `build.rs` only when it sees a change. A missed change would leave a stale version list. | low | medium | `build.rs` prints `rerun-if-changed` for the `src/versions` directory, so an added or removed file triggers a rerun. | open |
| R-004 | security | A crate dependency gains a known vulnerability. | low | medium | A vulnerability scan of `Cargo.lock` runs in CI. | open |
| R-005 | security | A server bound to every interface exposes the API to the network. | medium | medium | The binary binds `127.0.0.1:8080` unless `ADDR` names another address. `ADDR=0.0.0.0:port` binds every interface with no warning (S-001). | open |
| R-006 | security | The app accepts any `Host` header, so DNS rebinding can reach a local server (S-002). | low | medium | Loopback bind only. A Host allowlist is a production action. | open |
| R-007 | security | The server sets no header read timeout and no connection cap, so idle sockets stay open (S-003). | medium | medium | Loopback bind only. Timeouts and a connection cap are production actions. | open |
| R-008 | technical | `build.rs` mounts a symlink or folder with a version name, even one that points outside the component (S-007). | low | low | Only a developer with write access to `src/versions` can add one. | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | crates.io stays reachable from the build host and CI. | No build, no tests. | open |
