# Security Report - go-versions

**Skill:** [validate-and-accept](../../ravintio-north-star/skills/ravintio-validate-and-accept/SKILL.md)
**Feature:** 0000003-go-versions
**Wave:** not waved
**Version:** 0.3.0

> It is advisory. The review makes no code changes. All findings need human review before action.

## Summary

**Overall Risk Assessment:** medium for production use, low for the stated local prototype use.
**Components Reviewed:** go-versions.
**Review Scope:** code review, dependency audit, CI workflow review, threat model.

Counts by severity: critical 0, high 0, medium 2, low 6, informational 5.

The service answers one read-only route per version over a hard-coded in-memory dataset. It has no database, no outbound calls and no credentials. No request value reaches the file system. The main gaps come from the accepted lack of auth (ADR-0004) and from a bare `http.ListenAndServe`. The build host cannot reach `vuln.go.dev`, so `govulncheck` did not run here. It runs in CI only. The review could not confirm the action SHAs offline.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | low | config | go-versions | `cmd/server/main.go:20-25` builds an `http.Server` with `ReadHeaderTimeout` of 5s after this review. It still sets no `ReadTimeout`, `WriteTimeout` or `IdleTimeout`. A slow client holds a connection and a goroutine open without limit. This allows a Slowloris denial of service. The default header limit is 1 MiB per request. | Build an `http.Server` with `ReadHeaderTimeout` (for example 5s), `ReadTimeout`, `WriteTimeout`, `IdleTimeout` and a smaller `MaxHeaderBytes`. | partly mitigated: P3 added `ReadHeaderTimeout` |
| S-002 | medium | config | go-versions | `cmd/server/main.go:15-18` takes `ADDR` from the environment without validation. A value such as `:8080` or `0.0.0.0:8080` binds every interface and exposes the unauthenticated API. The default `127.0.0.1:8080` is safe. The README (line 5) warns but no code enforces it. | Reject non-loopback hosts unless an explicit opt-in variable is set. Log a warning when the bind is not loopback. | open |
| S-003 | medium | auth | go-versions | `internal/users/users.go:54` serves `GET /users/{id}` under `/api/v1/` and `/api/v2/` with no authentication and no rate limiting. Anyone who reaches the port can enumerate ids. ADR-0004 accepts this for local use. The data is synthetic. | Keep the README warning. Before any shared deployment, add auth and rate limiting at a gateway or in middleware. Supersede ADR-0004. | accepted |
| S-004 | low | injection | go-versions | `internal/users/users.go:58` echoes the raw path value into the INVALID_ID message with `%q`. Assessment follows this table. No breakout exists, but the echo amplifies a large input. | Cap the echoed length (for example 64 bytes) or drop the value from the message. | open |
| S-005 | low | config | go-versions | `internal/users/users.go:79-80` sets `Content-Type: application/json` but no `X-Content-Type-Options: nosniff`. No other hardening headers exist. The JSON body is not rendered as HTML, so the impact is small. | Add `X-Content-Type-Options: nosniff` in `writeJSON` before any shared deployment. | open |
| S-006 | low | injection | go-versions | `internal/genversions/genversions.go:20-36` and `internal/versions/all/all_gen.go:6-9` link every `internal/versions/vN` folder into the binary. A planted folder with a valid Go package runs its `init()` at start. This needs write access to the source tree. The `^v[0-9]+$` check filters names only (R-004). | Review every new `vN` folder like any code change. Protect the branch with required reviews. | open |
| S-007 | low | dependency | go-versions | `.github/workflows/go-versions.yml:73` runs `govulncheck@v1.10.0` through `go run`. The tool comes from the module proxy and is verified by the checksum database, not by a hash in the repository. The scan needs `vuln.go.dev`, which the build host blocks. No local scan result exists. | Keep the CI step. Pin the tool in a tools module with a `go.sum` entry if the team wants a hash. Record the CI result at P3. | open |
| S-008 | low | iac | go-versions | `.github/workflows/go-versions.yml:33` and `:38` pin both actions by SHA with a version comment. `git ls-remote` confirmed the `setup-go` SHA matches tag v6.5.0. The `checkout` SHA matches the other workflows in this repo. The comment `# v4` names a moving major tag, not a release. `runs-on: ubuntu-latest` (line 26) also floats. | Confirm both SHAs against the release tags. Use the full release in the comment. Pin the runner image if reproducibility matters. | open |
| S-009 | informational | injection | go-versions | `cmd/genversions/main.go:13-14` reads `-dir` and `-out` from flags. `internal/versions/all/generate.go:3` fixes both values for `go generate`. The server never calls the generator. `genversions.Generate` (line 19) reads a directory, but no HTTP value reaches it. `e.IsDir()` is false for symlinks. | None. | mitigated |
| S-010 | informational | auth | go-versions | No credentials exist in any `.go` file, `go.mod`, the tests or the workflow. A grep for password, secret, token and apikey found nothing. The workflow sets `persist-credentials: false` (line 35). | None. | mitigated |
| S-011 | informational | iac | go-versions | The workflow sets `permissions: contents: read` (lines 17-18), uses `pull_request` and not `pull_request_target`, holds no secrets and sets a 10 minute timeout (line 27). `cache: false` (line 41) removes cache poisoning. `go-version-file` takes the Go patch release from `go.mod`. | None. | mitigated |
| S-012 | informational | config | go-versions | `concurrency` (lines 20-22) groups by ref with `cancel-in-progress: true`. A second push to `main` cancels the first run, so the earlier commit may never get a `govulncheck` result. | Set `cancel-in-progress` to false for push events on `main`. | open |
| S-013 | informational | data-exposure | go-versions | The server speaks plain HTTP (`cmd/server/main.go:25`) and logs only the bind address (line 19). Responses carry synthetic names. `strconv.Atoi` at `users.go:56` accepts `+1`, `-1` and `007` as aliases of valid ids. Unknown routes return the default plain-text 404 and do not echo input. | Use TLS at a gateway for any shared deployment. | accepted |

### Assessment of the INVALID_ID echo (S-004)

`fmt.Sprintf("%q", raw)` quotes the decoded path value in Go syntax. It escapes quotes, backslashes and control characters. It writes invalid UTF-8 bytes as `\x` sequences. `json.Encoder` then escapes the string again, including `<`, `>` and `&` as `<`, `>` and `&`. Neither layer allows a break out of the JSON string, so JSON injection is not possible. The response type is `application/json`, so a browser does not run it as script. The server does not log requests, so log injection does not apply. One gap remains. A request line of up to 1 MiB comes back in the body, and each `<` grows to six bytes. This amplification is small and the 404 path echoes only an integer. Severity stays low.

## Dependency Audit

The module has no `require` lines (`go.mod:1-3`). The code uses the Go standard library only. `go.sum` does not exist, which matches an empty dependency set.

`govulncheck` did not run on the build host because the host blocks `vuln.go.dev`. It runs in CI (`.github/workflows/go-versions.yml:73`). The local toolchain is Go 1.24.7. The review did not check standard library advisories against it.

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| Go standard library (`net/http`, `encoding/json`, `go/format`) | go 1.24 (CI takes the latest 1.24 patch) | not scanned locally, CI scan pending | low | accept-risk until the CI run reports |
| golang.org/x/vuln/cmd/govulncheck (CI tool only) | v1.10.0 | none known | low | accept-risk. Not linked into the binary |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Slow client exhausts connections | Many open connections that send bytes slowly | go-versions | medium | medium | `ReadHeaderTimeout` of 5s. Loopback bind limits reach | No read, write, or idle timeout (S-001) |
| Public exposure of a dev server | Operator sets `ADDR` to `:8080` | go-versions | low | medium | Default `127.0.0.1:8080`, README warning | No code check (S-002) |
| Id enumeration of users | Scripted GET calls to `/api/vN/users/{id}` | go-versions | medium | low | Two synthetic records only | No auth or rate limit (S-003) |
| Injection through the id | Crafted path value in INVALID_ID | go-versions | low | low | `%q` quoting and JSON encoding | Length amplification (S-004) |
| Path traversal | Crafted id or route reaching the file system | go-versions | low | low | The server reads no file. Generator input is a fixed flag | None |
| Malicious `vN` folder planted on disk | Write access to the source tree | go-versions | low | high | Name rule, `Register` name check, code review | `init()` runs any code (S-006) |
| Poisoned CI tool or action | Altered action tag or tool download | workflow | low | medium | SHA-pinned actions, checksum database, read-only token | SHAs unverified, tool not hash-pinned (S-007, S-008) |
| CI token abuse | Malicious pull request | workflow | low | low | `contents: read`, no secrets, no credential persistence | None |

## Risk Register Cross-Reference

| Risk | Code verdict | Evidence |
|------|--------------|----------|
| R-001 (forgotten `go generate`) | Mitigated. | `internal/versions/all/all_test.go` compares `all_gen.go` with fresh output. CI also runs `go generate` and `git diff --exit-code` (workflow lines 57-58). |
| R-002 (host blocks `go.dev`) | Open. Not a code risk. | The same block hides `vuln.go.dev` from the build host (S-007). `go.mod` says `go 1.24`, while the mitigation text says no feature newer than 1.22. Align the register text. |
| R-003 (standard library gains a known vulnerability) | Mitigated in CI only. | The `govulncheck` step exists (workflow line 73), but no local result exists. The mitigation depends on A-001. Treat as open until the CI run passes. |
| R-004 (stray `vN` folder goes live) | Open, partly mitigated. | The name rule (`genversions.go:26`, `registry.go:24`) blocks odd names. A stray folder with Go code still links and runs `init()` (S-006). `Register` panics on duplicates and bad names (`registry.go:24-31`). |
| A-001 (module proxy stays reachable from CI) | Open. | CI needs the proxy for `go run govulncheck@v1.10.0`. A failure fails the build, so the gate fails closed. |

## Recommendations

Top actions before production:

1. Add read, write, and idle timeouts to the `http.Server` (S-001).
2. Add authentication, authorisation and rate limiting, and supersede ADR-0004 (S-003).
3. Validate `ADDR` and refuse a non-loopback bind without an explicit opt-in (S-002).
4. Terminate TLS at a gateway or in the server (S-013).
5. Add `X-Content-Type-Options: nosniff` and cap the echoed id length (S-004, S-005).
6. Confirm the action SHAs against their release tags and pin the tool and runner (S-007, S-008).
7. Record a passing CI `govulncheck` run, then close R-003 and A-001.
8. Stop `cancel-in-progress` from cancelling runs on `main` (S-012).
