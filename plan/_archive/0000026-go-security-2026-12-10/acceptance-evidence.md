# Acceptance Evidence - 0000026-go-security

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. The module stays on the standard library. `govulncheck` runs in CI |
| Semantic correctness | Pass. 7 of 7 acceptance criteria map to tests in `internal/app/hardening_test.go`, `internal/users/users_test.go`, `internal/app/listen_test.go`, `test/system/server_test.go`, and `test/system/ci_test.go` |
| Lint and typecheck | `gofmt -l` lists no file. `go vet ./...` passes |
| Test, clean clone at `8247362` | 394 passed, 0 failed across seven components. Go statement coverage 100.0% |
| Baseline | No baseline failures. No new failing suite |
| Build | `go build ./cmd/server` builds the binary, and it serves both versions |
| Archetype gates | None installed, exit 0 |

Self-correction cycles: 1. The first U2 RED run hung on the old server, and the test gained a timeout.

## Security

- Critical 0, high 0, medium 0, low 4. See `plan/current/security-report.md`.
- 5 findings of backlog 0000019 end fixed. ADR-0032 accepts the planted-package and `govulncheck` points.

## Execution

- 7 of 7 criteria read `verified` against the built binary. See `plan/current/verification-report.md`.
- NFR-001: the system test kept its p95 assertion under 50 ms.
- No check reported a missing program.

## Docs edit pass

- Scope: the changed docs under `docs/` and `src/go-versions/`.
- 1 cycle and 9 fixes. The main fix: the risk doc no longer says `Register` panics catch a missing `init()` call.
- `prose-check.mjs check` and `docs-check.mjs check` exited 0.
