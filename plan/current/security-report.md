# Security Report - 0000026-go-security

**Scope:** the change in this run: `internal/app/app.go`, `internal/app/listen.go`, `internal/users/users.go`, `cmd/server/main.go`, and the workflow. The reviewer ran live probes against the built binary on `127.0.0.1:18600`.

## Backlog 0000019 findings

| Finding | Outcome | Evidence |
|---------|---------|----------|
| 0000003 S-002 unchecked `ADDR` | fixed | `app.ListenAddr` refuses an empty or non-loopback host. The binary exits 2 |
| 0000003 S-004 unbounded echo | fixed | The message quotes at most 64 bytes |
| 0000003 S-005 no `nosniff` | fixed | The wrapper sets it on every response, the mux 404 and 405 included |
| 0000003 S-006 planted `vN` package | accepted (ADR-0032) | It needs write access to the source tree. Code review covers it |
| 0000003 S-007 `govulncheck` by `go run` | accepted (ADR-0032) | The release stays pinned, and the Go checksum database verifies it |
| 0000003 S-008 floating runner and Go | fixed | `ubuntu-26.04`, Go 1.27.0, a version check, and the `v4.4.0` comment |
| 0000003 S-012 cancelled runs on `main` | fixed | `cancel-in-progress` is false on `main` |

## Findings in this run

| ID | Finding | Location | Severity | Mitigation | Status |
|----|---------|----------|----------|------------|--------|
| S-001 | `localhost` passes by name. The server binds what the resolver returns for it. | `internal/app/listen.go` | Low | The hosts file belongs to the local machine owner | accepted |
| S-002 | The echo cap can split a multi-byte character. `%q` escapes the stray bytes, so the JSON stays valid. | `internal/users/users.go` | Low | `%q` escaping | mitigated |
| S-003 | The error for a refused `ADDR` quotes the value on stderr only. No client sees it. | `internal/app/listen.go` | Low | Not needed | mitigated |
| S-004 | No auth and no rate limit, unchanged by this run. | Whole app | Low | ADR-0004 | accepted |

No finding is critical, high, or medium. No credential, path traversal, or injection sink exists in the change.

## Risk register

| Risk | Status in code |
|------|----------------|
| R-001 binary test needs `go build` | Mitigated. The test builds into a temp folder and stops the binary after 10 seconds. |
| R-002 echo cap splits a character | Mitigated. S-002. |
| R-003 planted `vN` package | Accepted. ADR-0032. |

## Overall risk

Low. The run closes the network exposure and adds `nosniff`.

## Top actions before production

- Add auth before any exposure beyond loopback (ADR-0004).
