# Security report (0000038-go-improvement)

A read-only subagent reviewed `src/go-versions` in a scratch copy. It sent raw TCP probes to a live server on a loopback port and stopped the server by its PID.

## Findings

| Finding | Location | Severity | Mitigation |
|---------|----------|----------|------------|
| `OPTIONS *` skipped the host rule, because the Go built-in reply ran first | `internal/app/server.go` | Low | Fixed in P3: `DisableGeneralOptionsHandler` sends it to the handler. `TestNewServerSendsOptionsStarToHandler` covers it |
| No cap on open connections | `internal/app/server.go` | Low | Accepted. The header timeout closes an idle connection after 5 seconds, and the server binds only to loopback |
| An absolute-form target overrides the `Host` header | `internal/app/host.go` | Info | Accepted. RFC 9112 requires it, and the host rule checks the result. Browsers never send this form to an origin server |
| The scheme of an absolute-form target goes unchecked | `internal/app/host.go` | Info | Accepted. The probe found no effect |
| A dot segment carried v1 retirement headers onto a redirect to v2 | `internal/app/app.go` | Info | Fixed in P3: the headers follow the cleaned path. `TestRetirementHeadersFollowCleanedPath` covers it |
| The `genversions` `-out` flag writes to any path | `cmd/genversions/main.go` | Info | Accepted. Only the operator sets it, and `go generate` passes a fixed value |
| CI fetches `govulncheck` at run time | `.github/workflows/go-versions.yml` | Info | Mitigated. The Go checksum database verifies the download, and the workflow reads with `contents: read` |
| One system test finds `go` on `PATH` | `test/system/server_test.go` | Info | Accepted for test code. No shell runs and every argument is fixed |
| The `Retire` panic named the old `v[0-9]+` rule | `internal/versions/retirement.go` | Info | Fixed in P3. `TestRetirePanicNamesTheRule` covers it |
| The `genversions` error repeated its prefix | `internal/genversions/genversions.go` | Info | Fixed in P3. `TestRunFails` covers it |

## Probes

- Host: the rule refused 30 odd forms, including IPv6 zones, percent-encoding, a trailing dot, bad ports, `127.1`, and an empty host. Go refused userinfo, NUL bytes, folded lines, and two `Host` headers before the handler ran.
- Ids: only `1` to `2147483647` passed. Every echo came back escaped as JSON and capped at 64 bytes.
- Paths: `/api/v10/` carried no v1 header. Encoded slashes got 404, and no redirect left the host.
- Limits: a slow header closed at 5 seconds and a slow body at 11 seconds. A 70 000-byte header got 431.
- Logs hold only the listen address. The component holds no credential.

## Supply chain

- `actions/checkout` tag `v4.4.0` resolves to `11d5960a326750d5838078e36cf38b85af677262`, which matches the workflow pin.
- `actions/setup-go` tag `v6.5.0` resolves to `924ae3a1cded613372ab5595356fb5720e22ba16`, which matches the workflow pin.
- `go.mod` lists no dependency. CI runs `govulncheck` v1.10.0 over the standard library.

## Risk register

- The host rule mitigates the DNS rebinding risk.
- The isolation test mitigates the cross-import risk.
- The server limits mitigate the slow client risk.

## Overall rating

Low. No critical, high, or medium finding remains open.
