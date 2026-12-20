# Acceptance evidence (0000042)

## Checks

| Check | Result |
|-------|--------|
| Library audit | No dependency added. `serde_json` moved to dev-dependencies |
| Requirement coverage | 9 of 9 criteria map to named tests |
| Lint and typecheck | `cargo clippy --all-targets -- -D warnings` and `cargo fmt --check` exit 0 |
| Tests | Full repo suite at P2 passed. Clean clone of HEAD after the P3 fixes: axum 71 passed, metrics 59 passed |
| Coverage | 96.3% of lines, 262 of 272, against the 90% gate. The design target moved from 97% to 96% in P2 |
| Supply chain | All five action SHAs match their tags. OSV reports no advisory |
| Metrics drift guard | `cli.mjs --check` exits 0 |
| Archetype gates | none installed |

Self-corrections: 4. Each has a Rework line in the build log:
- the registry and dependency graph that the ship check found not updated
- the unread pipelined connection that held a slot
- the binary test that could leave a child running
- the scratch folder path and the unquoted names in the build error

## Security

The fresh-context review rated the overall risk low. No critical, high, or medium finding. The agent fixed three low items and one info item test-first:
- `src/app.rs` closes each connection after 60 seconds.
- `tests/server.rs` stops the child process on drop.
- `tests/common/scratch.rs` refuses an existing path.
- `build/discover.rs` quotes each name in the build error.

Accepted items:
- names such as `v1.rs.bak`, which compile nothing
- the isolation test's blind spots for spaced paths and built paths
- the prefix rule for retirement headers on dot-segment paths

## Execution

The agent ran the release binary on loopback port 18094. Raw TCP requests observed each outcome:
- REQ-001: a foreign host, port 0, port 99999, and `080` got the JSON 400 with `nosniff`. `OPTIONS *` with a foreign host got it too. The loopback names got 200.
- REQ-002 AC-1: a planted `v01.rs` failed the build with exit 101 and named the file. A planted `validate.rs` built.
- REQ-003 AC-2: the binary on a held port printed `cannot bind` and exited 1.

Test runs and file inspection cover the rest:
- REQ-003 AC-1 is not-verifiable live, because it needs 257 held connections. `tests/server.rs` fills a cap of two.
- REQ-002 AC-2 and REQ-004 rest on `tests/isolation.rs`, `tests/workflow.rs`, and `tests/manifest.rs`.

## Search evidence

No program was missing. The agent found `cargo`, `cargo-llvm-cov`, and `python3` on `PATH`.

## Docs edit pass

A fresh-context subagent made 8 fixes in 5 changed docs in 1 cycle. It fixed a wrong claim that axum loads `serde_json` at run time, and it marked the Spring Boot wiring figure provisional. The final `prose-check.mjs` exit code was 0.

## Deviations

- The line coverage target moved from 97% to 96%. The missed lines are loop ends, the accepted accept-error branch, and the binary's serve path.
- U1 and U2 each built a private copy of HEAD plus their own files, because cargo would otherwise build the other unit's unfinished edits.
