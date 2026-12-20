# Test Coverage - go-versions

**Statement coverage of `internal/`:** 100.0% (target 90% or more). Coverage of the whole module is 93.3%. The two `main` functions stay at 0%.

**Test count:** 66 top-level tests, all passing under `-race`

## Test files

| Location | Level | Covers |
|----------|-------|--------|
| `internal/users/users_test.go` | unit | The seed, the shared handler, the strict id parser, the error bodies, the echo cap, and the method check |
| `internal/versions/registry_test.go` | unit | The registry rules and the version name table |
| `internal/versions/isolation_test.go` | unit | `go list -deps` finds no version package that imports another, and a planted import fails the check |
| `internal/versions/retirement_test.go` | unit | The `Retirement` header formats and the `Retire` rules |
| `internal/versions/v1/v1_test.go` | unit | The v1 shape and the v1 retirement dates |
| `internal/versions/v2/v2_test.go` | unit | The v2 shape |
| `internal/versions/all/all_test.go` | unit | The generated import list against the folder list |
| `internal/genversions/genversions_test.go` | unit | The generator output and its refusal of `v0` and `v01` folders |
| `cmd/genversions/main_test.go` | unit | The generator `run` function, its flags, and its failure paths |
| `cmd/server/main_test.go` | unit | The server `run` function: a bad `ADDR`, a listen failure, and a clean stop |
| `internal/app/app_test.go` | API | Mounting, one fake service across versions, the retirement headers, the unknown version 404, and the panic on a retirement with no factory |
| `internal/app/host_test.go` | API | The host allowlist table and the `HOST_NOT_ALLOWED` 400 |
| `internal/app/server_test.go` | unit | The server timeouts, the header limit, and the host rule on `OPTIONS *` |
| `internal/app/hardening_test.go` | API | `nosniff` on every response, the mux 404 and 405 included |
| `internal/app/listen_test.go` | unit | The loopback check on `ADDR` |
| `test/system/system_test.go` | system | A live server over real HTTP and raw TCP, with an absolute-form target and two `Host` headers. The NFR-001 p95 latency check measured 120 µs on the build host |
| `test/system/server_test.go` | system | The built server exits with status 2 on a non-loopback `ADDR` |
| `test/system/ci_test.go` | system | The pinned runner, Go release, action SHAs, and `main`-only triggers in the workflow |

## Target

90% statement coverage or more for `internal/`. Run `go test -coverpkg=./internal/... ./...` to measure it.
