# Acceptance Evidence - 0000016-rust-axum-sunset

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. `httpdate` 1.0.3 is the latest release and was already in `Cargo.lock` through `hyper` |
| Semantic correctness | Pass. 6 of 6 acceptance criteria map to tests in `tests/retirement.rs` and `tests/retirement_headers.rs` |
| Lint and typecheck | `cargo fmt --check` and `cargo clippy --all-targets -- -D warnings` pass |
| Test, clean clone at `912cd2e` | 325 passed, 0 failed across seven components. axum line coverage 95.4% (144 of 151 lines) |
| Baseline | No baseline failures. No new failing suite |
| Build | `cargo build --release` builds the binary, and it serves both versions |
| Archetype gates | None installed, exit 0 |

Self-correction cycles: 0.

## Security

- Critical 0, high 0, medium 0, low 8. See `plan/current/security-report.md`.
- The header values come from constants, so no request data reaches a header.
- Every response under `/api/v1/` carries both headers, the fallback 404 and the 405 included.

## Execution

- 6 of 6 criteria read `verified` against the release binary. See `plan/current/verification-report.md`.
- REQ-002 AC-2 ran with a temporary `src/versions/v3.rs` in a scratch copy. No other file changed.
- NFR-001: the live server test kept its p95 assertion under 50 ms.
- No check reported a missing program.

## Docs edit pass

- Scope: the changed docs under `docs/` and `src/rust-axum-versions/`.
- 1 cycle and 8 fixes. The main fix: ADR-0028 and the README now say the middleware adds the headers after the inner router answers.
- `prose-check.mjs check` and `docs-check.mjs check` exited 0.
