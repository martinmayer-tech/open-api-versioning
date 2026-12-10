# Risk - rust-axum-versions

**Overall level:** low

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| `build.rs` skips a badly named version file, such as `v01.rs` or `V3.rs`, with no message | medium | low | A convention test runs the discovery rule against good and bad file names. ADR-0018 records the rule |
| A version file that lacks a `Version` type fails the build with a compiler error, not a clear message | medium | low | The README states the convention |
| The version list lives in `OUT_DIR`, so a reader sees it only in the build output | high | low | A convention test checks that the app holds exactly the two version files |
| A crate gains a known vulnerability | low | medium | OSV-Scanner checks `Cargo.lock` in CI (ADR-0020) |
| crates.io becomes unreachable from the build host or CI | low | high | None. A build and the tests need crates.io |
| Someone binds the app to a public interface through `ADDR` | medium | medium | The default address is `127.0.0.1:8080`. The README warns that no auth exists (ADR-0004) |
