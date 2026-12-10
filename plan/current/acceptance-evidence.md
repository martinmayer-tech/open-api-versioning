# Acceptance Evidence - 0000007-rust-axum-versions

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. The Rust prefer and avoid list holds no entries yet |
| Semantic correctness | Pass. 9 of 9 acceptance criteria map to tests tagged `Covers REQ-nnn AC-n` |
| Lint | Pass. `cargo fmt --check` and `cargo clippy --all-targets -- -D warnings` |
| Typecheck | Pass. `rustc` compiles the crate and the tests on Rust 1.100.1 |
| Test, clean clone at `06301a8` | 202 passed, 0 failed across seven components. Rust line coverage 93%, 97 of 104 lines |
| Baseline | No baseline failures. No new failing suite |
| Dependency audit | CI runs OSV-Scanner on `Cargo.lock`. The proxy blocks `api.osv.dev` locally |
| Build | `cargo build` and a server start pass |
| Archetype gates | None installed, exit 0 |

Self-correction cycles: 2 (the coverage gate at 89.89%, and security S-006).

## Security

- Critical 0, high 0, medium 3, low 9, informational 7. See `plan/current/security-report.md`.
- S-001 (medium, open): `ADDR=0.0.0.0:port` binds every interface with no warning. The default bind is `127.0.0.1:8080`.
- S-002 (medium, open): the app accepts any `Host` header, so a DNS rebinding page could read the local API. The data is synthetic and read-only.
- S-003 (medium, open): the server sets no header read timeout and no connection cap. R-007 tracks it.
- S-006 (low, mitigated): `src/rust-axum-versions/src/users/mod.rs` now maps a non-UTF-8 id to the JSON `INVALID_ID` body. `tests/v1.rs` and `tests/v2.rs` cover it.

## Execution

- 8 of 9 criteria read `verified` against a live server. See `plan/current/verification-report.md`.
- REQ-003 AC-1 ran with a temporary `src/versions/v3.rs` in a scratch copy. No other file changed.
- REQ-003 AC-3 is `not-verifiable` by a live run. The binary always passes `SeedUserService`, so `tests/convention.rs` holds the only observation.
- NFR-001: p95 2.09 ms over 100 sequential requests. The target is under 50 ms.
- No check reported a missing program. P0 updated Rust from 1.97.0 to 1.100.1 with `rustup`.

## Docs edit pass

- Scope: 16 changed docs under `docs/` and `src/rust-axum-versions/`.
- 2 cycles and 10 fixes.
- `prose-check.mjs check` and `docs-check.mjs check` exited 0.
