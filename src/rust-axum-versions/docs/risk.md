# Risk - rust-axum-versions

**Overall level:** low

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| A badly named version file, such as `v01.rs` or `V3.rs`, serves nothing | medium | low | `build.rs` fails the build and names each such file. Tests cover the rule (ADR-0018, ADR-0045) |
| A pull request adds a symlink named `vN.rs` that mounts code from outside the folder | low | medium | Discovery fails the build on a symlink or folder with a version name (ADR-0036) |
| A version file that lacks a `Version` type fails the build with a compiler error, not a clear message | medium | low | The README states the convention |
| The version list lives in `OUT_DIR`, so a reader sees it only in the build output | high | low | A convention test checks that the app holds exactly the two version files |
| A crate gains a known vulnerability | low | medium | OSV-Scanner checks `Cargo.lock` in CI on each change and every week. CI never cancels a run on `main` (ADR-0020, ADR-0036) |
| A slow or silent client holds every connection | low | medium | A 10-second header read timeout, a 60-second connection lifetime, and a cap of 256 connections. Tests fill a small cap and end a held connection (ADR-0036, ADR-0045) |
| crates.io becomes unreachable from the build host or CI | low | high | None. A build and the tests need crates.io |
| Someone binds the app to a public interface through `ADDR` | low | medium | The binary exits with status 2 on an `ADDR` that is not loopback. The host layer refuses a foreign `Host` (ADR-0036) |
