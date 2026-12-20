---
title: "Backlog Entry: 0000046 - Go review findings"
summary: "Verified engineering, coverage, and security findings for Go, for pickup by roadmap row 26."
status: "open"
priority: "low"
theme: "code-improvement"
---
# Backlog Entry: 0000046 - Go review findings

**Source feature:** 0000035-code-review-sweep

**Source phase:** P2

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-20

---

## Problem

The code review sweep found the issues below in `src/go-versions/`. Each row quotes its evidence.

### Summary
- Measured line coverage: 100.0% of statements in `internal/` via `go test -count=1 -coverpkg=./internal/... -coverprofile=<scratch>/cover-ci.out ./...` (the CI gate scope). 86.2% with `-coverpkg=./...`, because `cmd/server/main.go` and `cmd/genversions/main.go` count as 0.0%. (Go measures statement coverage. Go has no separate line metric.)
- Tests: 40 pass / 0 fail, `go test -count=1 -v ./...` (local go1.27.0). `go test -race ./...` passes. `go vet ./...` clean. `gofmt -l .` empty.
- govulncheck: not run. `go run golang.org/x/vuln/cmd/govulncheck@v1.10.0 ./...` failed. The proxy refused vuln.go.dev (HTTP 403). Locally, `go run pkg@version` also switched to the base go1.26.12 toolchain, which cannot load go1.27 sources. CI installs 1.27.5 directly, so that second point applies only to this sandbox.
- Finding counts: high 0, medium 0, low 4, info 5.

### Findings
| ID | Severity | Category | Location | Finding | Evidence | Suggested fix |
|----|----------|----------|----------|---------|----------|---------------|
| GO-01 | low | security | internal/app/app.go:35 | No Host header allowlist. A loopback bind alone does not stop DNS rebinding: a page in the browser can read the API under a foreign name. ADR-0029 applies the Host rule only "where a finding names the Host header". No Go finding did, so this is new evidence, not a refiled accepted point. Impact is small (seed data only, ADR-0004). | Live probe with `ADDR=127.0.0.1:18081`: `curl -H 'Host: evil.example' .../api/v1/users/1` returned `HTTP/1.1 200 OK {"id":1,"name":"Ada Lovelace"}` | Wrap the mux in a host check next to `nosniff` that answers 400 unless the hostname is `localhost`, `127.0.0.1` or `[::1]`, any port, as java-spring-versions does (LocalHostTest.java). Add a hardening test. |
| GO-02 | low | engineering | internal/users/users.go:56 | `strconv.Atoi` accepts a sign and leading zeros, so non-canonical ids reach the same user. An out-of-range id gets the message "is not an integer", which is wrong for that input. | Live probe: `/api/v1/users/+1` -> `200 {"id":1,...}`; `/api/v1/users/001` -> `200 {"id":1,...}`; `/api/v1/users/99999999999999999999` -> `400 ... "The id \"99999999999999999999\" is not an integer."` | Accept only `^[0-9]+$` (or `^-?[1-9][0-9]*$` to match the sibling prototypes) before `Atoi`. Check what the other six prototypes do so they stay alike. Leave the 400 text unchanged, because the contract quotes it. |
| GO-03 | low | security | cmd/server/main.go:22-26 | `http.Server` sets only `ReadHeaderTimeout`. It has no `ReadTimeout`, `WriteTimeout`, `IdleTimeout` or tighter `MaxHeaderBytes`, so a local client can hold connections open with no limit. The loopback bind limits the impact. | `srv := &http.Server{ Addr: addr, Handler: ..., ReadHeaderTimeout: 5 * time.Second, }` | Add `ReadTimeout`, `WriteTimeout` and `IdleTimeout` (for example 10s, 10s, 60s). |
| GO-04 | low | engineering | internal/versions/retirement.go:27; internal/app/app.go:30 | `Retire` validates the name pattern but never checks that the version is registered. `NewWith` ignores a retirement that has no matching factory, so a typo such as `Retire("v11", ...)` for v1 passes silently and the headers never appear. | `if r, ok := ret[name]; ok {` loops over `reg.Names()` only. `Retire` has no registry lookup. | In `NewWith`, fail (panic at start or return an error) when `ret` holds a name missing from `reg`, and add a test for it. |
| GO-05 | info | security | .github/workflows/go-versions.yml:11,23 | The workflow triggers on pushes to `master`, but `cancel-in-progress` is false only for `refs/heads/main`. A run on `master` can be cancelled. This matters only if `master` ever exists. ADR-0029 says a run on main is never cancelled. | `branches: [ main, master ]` / `cancel-in-progress: ${{ github.ref != 'refs/heads/main' }}` | Drop `master` from the triggers, or use `!contains(fromJSON('["refs/heads/main","refs/heads/master"]'), github.ref)`. Update ci_test.go's expected string to match. |
| GO-06 | info | engineering | internal/versions/registry.go:20,42 | `^v[0-9]+$` accepts both `v1` and `v01`. They register as separate versions with equal `number()`, so `Names()` order between them is unstable and both mount as `/api/v1/` and `/api/v01/`. Latent, because no such package exists. | `var namePattern = regexp.MustCompile(`^v[0-9]+$`)`; `return number(a) - number(b)` | Use `^v(0|[1-9][0-9]*)$` in registry and genversions `folderPattern`. |
| GO-07 | info | coverage | cmd/server/main.go:15; cmd/genversions/main.go:12 | The 90% gate uses `-coverpkg=./internal/...`, so neither `main` counts. test/system/server_test.go builds and runs the server binary, but no test drives `genversions` main (flag parsing, write error). | `goversions/cmd/genversions/main.go:12: main 0.0%`; `goversions/cmd/server/main.go:15: main 0.0%` (coverpkg=./...) | Keep `main` thin (it already is). Optionally add an exec test for `go run ./cmd/genversions -dir <tmp> -out <tmp>/x.go`. |
| GO-08 | info | coverage | internal/users/users_test.go; internal/app/hardening_test.go | Tested statements leave some behaviours unchecked: a signed or zero-padded id (GO-02), an overflowing id, a HEAD request (Go 1.22+ `GET` patterns also match HEAD), a foreign Host (GO-01), and a retirement with no registered version (GO-04). | `grep` of the tests finds no case for `+1`, `001`, `HEAD`, or an out-of-range id | Add table cases once GO-01, GO-02 and GO-04 are decided. |
| GO-09 | info | security | .github/workflows/go-versions.yml:33,38 | Unverified: the action SHAs and their release comments (`actions/checkout@11d5960a... # v4.4.0`, `actions/setup-go@924ae3a1... # v6.5.0`) could not be checked against GitHub from this sandbox. The govulncheck result is also unverified (vuln.go.dev blocked). | ci_test.go only checks the SHA and comment format | Check once against the upstream tags, or let Dependabot or Renovate keep them current. |

### Not findings
- nosniff wraps the whole mux, so mux-level 404 and 405 replies carry it (app.go:39, hardening_test.go). Fixed per ADR-0032 S-005.
- `ListenAddr` refuses an empty host, `0.0.0.0` and LAN IPs, and accepts `localhost`, 127/8 and `::1`. server_test.go confirms exit status 2. (S-002)
- The echo cap is 64 bytes plus `...`. JSON encoding escapes the value, and a cut in the middle of a UTF-8 rune turns into U+FFFD, not raw bytes. (S-004)
- Deprecation `@<unix>` (RFC 9745) and Sunset HTTP-date in UTC (RFC 8594). The server sets the headers before the handler runs, so error replies keep them.
- Registry and Retirements panic on a bad name, a duplicate or a nil factory or zero time. `All()` and `AllRetirements()` return copies.
- all_gen.go matches the generator output (test plus CI `git diff` step).
- Workflow: `permissions: contents: read`, `persist-credentials: false`, every action pinned by SHA. The workflow pins the runner and Go 1.27.5 with a version check. Also present: no `${{ }}` untrusted input in `run` steps, `timeout-minutes: 10`, race detector, 90% gate.
- No third-party modules (`go.mod` has no require lines), so no lock-file or hash-pinning gap. The `go run ...@v1.10.0` pin for govulncheck stays as it is (S-007). The planted-vN point stays too (S-006).
- No credentials found in the component or its workflow.
- README layout, ADDR rules, default address and steps to add a version match the code. docs/test-coverage.md's 100.0% for `internal/` matches the measured figure.

## Suggested Action

Roadmap row 26 (`0000038-go-improvement`) picks up this entry. Check each finding again on `main`. Fix it test-first, or accept it in the row ADR under ADR-0038.

## Why Deferred

ADR-0038 gives each component its own row. This row reviews and does not fix.
