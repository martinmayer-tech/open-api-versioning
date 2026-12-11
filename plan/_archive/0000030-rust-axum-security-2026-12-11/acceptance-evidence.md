# Acceptance Evidence - 0000030-rust-axum-security

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. `hyper` and `hyper-util` become direct dependencies. `Cargo.lock` gains no crate |
| Semantic correctness | Pass. 9 of 9 acceptance criteria map to tests in `tests/hardening.rs`, `tests/local_only.rs`, `tests/discovery_safety.rs`, and `tests/workflow.rs` |
| Lint and typecheck | `cargo fmt --check` and `cargo clippy --all-targets -- -D warnings` pass |
| Test, clean clone at `b8a4b02` | 492 passed, 0 failed across seven components |
| Baseline | No baseline failures. No new failing suite |
| Build | `cargo build` builds the binary, and it serves both versions on loopback |
| Archetype gates | None installed, exit 0 |

Self-correction cycles: 2. Two user stories broke the sentence limit in P0.

## Security

- Critical 0, high 0, medium 0, low 3. See `plan/current/security-report.md`.
- 9 findings of backlog 0000023 end fixed.

## Execution

- 9 of 9 criteria read `verified` against the built binary. See `plan/current/verification-report.md`.
- NFR-001: the live server test kept its p95 assertion under 50 ms.
- No check reported a missing program.

## Docs edit pass

- Scope: the changed docs under `docs/`, `src/rust-axum-versions/`, and the changelog.
- 1 cycle and 3 fixes. The main fix named each refused `Host` form in the interface contract.
- `prose-check.mjs check` and `docs-check.mjs check` exited 0.
