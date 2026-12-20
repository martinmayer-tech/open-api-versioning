# Acceptance evidence (0000038)

## Checks

| Check | Result |
|-------|--------|
| Library audit | No library added. `go.mod` lists no dependency |
| Requirement coverage | 10 of 10 criteria map to named tests in `internal/`, `cmd/`, and `test/system` |
| Lint and typecheck | `gofmt -l` lists no file. `go vet ./...` exits 0 |
| Tests | Full repo suite at P2 passed. Clean clone of HEAD: Go 66 top-level tests pass under `-race`, `internal/` at 100.0%, metrics 59 passed |
| Coverage gate | 100.0% of `internal/` against the 90% CI gate. The whole module reaches 93.3% |
| Supply chain | Both action SHAs match their tags. CI runs `govulncheck` v1.10.0 |
| Metrics drift guard | `cli.mjs --check` exits 0 |
| Archetype gates | none installed |

Self-corrections: 4. Each has a Rework line in the build log:
- the repeated `genversions` error prefix
- the host rule on `OPTIONS *`
- v1 retirement headers on a dot-segment redirect to v2
- the old name rule in the `Retire` panic

## Security

No critical, high, or medium finding. The fresh-context review rated the overall risk low. The agent fixed these items test-first:
- `internal/app/server.go` sends `OPTIONS *` to the handler, so the host rule applies.
- `internal/app/app.go` matches the retirement prefix on the cleaned path.
- `internal/versions/retirement.go` and `internal/genversions/genversions.go` give exact messages.

Accepted items:
- no cap on open connections, given the 5-second header timeout and the loopback bind
- an absolute-form target that overrides `Host`, as RFC 9112 requires
- the operator-set `-out` flag of `genversions`

## Execution

The agent built `cmd/server` and ran it on a loopback port. `curl` and `nc` observed each outcome:
- REQ-001: a foreign host and an absolute-form target got 400 `HOST_NOT_ALLOWED`. The three loopback names got 200.
- REQ-002 AC-1: `01`, `+1`, `0`, and `2147483648` got 400 with the 1 to 2147483647 message.
- REQ-003 AC-2: `genversions` exited 1 on a `v01` folder and wrote no file.
- REQ-004: `go list -deps` found no cross-import, and a planted one failed the check. The workflow lists `main` only.

Not verifiable from outside the process:
- REQ-002 AC-2: `TestNewServerSetsLimits` passed.
- REQ-003 AC-1: `TestNewWithPanicsOnUnregisteredRetirement` passed.

## Search evidence

No program was missing. The agent found `go`, `curl`, and `nc` on `PATH`. This container has no `govulncheck`, and CI runs it.

## Docs edit pass

A fresh-context subagent edited 6 changed docs in 3 cycles. It fixed one wrong claim: the server sets four timeouts, not three. The final `prose-check.mjs` exit code was 0.

## Deviations

- U1 moved the retirement headers out of the mux and around it, so the host 400 keeps them. ADR-0042 records the wrapper order.
- U1 exported `users.WriteError`, so the host 400 uses the shared error body.
