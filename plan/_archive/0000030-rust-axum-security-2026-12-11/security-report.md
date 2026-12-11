# Security Report - 0000030-rust-axum-security

**Scope:** the change in this run: `src/app.rs`, `src/main.rs`, `src/users/mod.rs`, `build/discover.rs`, `build.rs`, `Cargo.toml`, `Cargo.lock`, and the workflow. The reviewer ran live probes against the built binary on `127.0.0.1:18150`.

## Backlog 0000023 findings

| Finding | Outcome | Evidence |
|---------|---------|----------|
| 0000007 S-001 open bind address | fixed | The binary exits 2 on an `ADDR` that is not a loopback IP and port |
| 0000007 S-002 any `Host` accepted | fixed | A foreign, missing, or repeated `Host`, or a foreign absolute-form target, gets a 400 |
| 0000007 S-003 no timeouts or cap | fixed | A partial or silent connection closes after 10 seconds. A semaphore caps connections at 256 |
| 0000007 S-004 unbounded echo | fixed | The message quotes at most 64 bytes in whole characters |
| 0000007 S-005 no `nosniff` | fixed | Every response carries `nosniff`, the host 400 included |
| 0000007 S-007 symlinked version file | fixed | A symlink or folder with a version name fails the build |
| 0000007 S-008 silent misnamed file | fixed | `build.rs` warns on each misnamed version file |
| 0000007 S-011 floating runner and comment | fixed | `ubuntu-26.04` twice, the `v4.4.0` comment, the `main` guard, and a cache that saves on `main` only |
| 0000007 S-012 scan only on change | fixed | A weekly cron runs the workflow and its scan |

## Findings in this run

| ID | Finding | Location | Severity | Mitigation | Status |
|----|---------|----------|----------|------------|--------|
| S-001 | A client that sends its headers in time can still hold a keep-alive connection between requests. The cap bounds the total at 256. | `src/app.rs` | Low | hyper applies the header timeout to each new request, so an idle keep-alive connection closes too | accepted |
| S-002 | `dtolnay/rust-toolchain` publishes only a moving `v1` tag, so its comment can't name a release. | `.github/workflows/rust-axum-versions.yml` | Low | The SHA pin freezes the action code | accepted |
| S-003 | No auth and no rate limit, unchanged by this run. | Whole app | Low | ADR-0004 | accepted |

No finding is critical, high, or medium. No credential, path traversal, or injection sink exists in the change. `Cargo.lock` gains no crate.

## Risk register

| Risk | Status in code |
|------|----------------|
| R-001 hyper drops an axum serve feature | Mitigated. The live server tests run through `serve()`. |
| R-002 the cap blocks parallel tests | Mitigated. The full suite passed. |
| R-003 a silent connection stays open | Mitigated. A test and a live probe saw it close. |
| R-004 the echo cap splits a character | Mitigated. The cap stops on a character boundary, and a test covers it. |

## Overall risk

Low. The run closes the network exposure, bounds slow clients, adds a host layer, and hardens discovery.

## Top actions before production

- Add auth before any exposure beyond loopback (ADR-0004).
- Add request logging before any shared deployment.
