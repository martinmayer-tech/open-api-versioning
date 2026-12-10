# Acceptance Evidence - 0000003-go-versions

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. The component uses the Go standard library only |
| Semantic correctness | Pass. 9 of 9 acceptance criteria map to tests tagged `Covers REQ-nnn AC-n` |
| Lint (`gofmt -l`, `go vet`) | Pass |
| Typecheck | `go vet` and `go build` cover it. Pass |
| Test, clean clone | 77 passed, 0 failed across three components. Go statement coverage of `internal/` 100.0% |
| Baseline | No baseline failures. No new failing suite |
| Vulnerability scan | Not run locally. The host blocks `vuln.go.dev`. The CI job runs `govulncheck` (`.github/workflows/go-versions.yml:73`) |
| Build | `go build ./cmd/server` passes |
| Archetype gates | None installed, exit 0 |

Self-correction cycles: 2 (requirement tags and the v2 bad-id case, then the S-001 header timeout).

## Security

- Critical 0, high 0, medium 2, low 6, informational 5. See `plan/current/security-report.md`.
- ADR-0004 accepts the lack of auth and rate limiting for local use (S-003).
- S-002: a non-loopback `ADDR` exposes the server. The default binds `127.0.0.1`.
- P3 added `ReadHeaderTimeout` at `src/go-versions/cmd/server/main.go:23`, which lowers S-001 to low.

## Execution

- 8 of 9 criteria read `verified` against a built `./cmd/server` binary. See `plan/current/verification-report.md`.
- REQ-003 AC-1 ran with a temporary `v3` package in a scratch copy. The stale test failed first, then `go generate` added one import.
- REQ-003 AC-3 is `not-verifiable` by a live run. The binary always uses the seed store, so `internal/app/app_test.go` holds the only observation.
- No check reported a missing program.

## Docs edit pass

- Scope: 14 changed docs under `docs/` and `src/go-versions/`.
- 1 cycle and 2 fixes. `prose-check.mjs check` exited 0.
