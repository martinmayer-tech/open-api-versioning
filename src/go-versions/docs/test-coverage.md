# Test Coverage - go-versions

**Statement coverage of `internal/`:** 100.0% (target 90% or more)

**Test count:** 40 top-level tests, all passing

## Test files

| Location | Level | Covers |
|----------|-------|--------|
| `internal/users/users_test.go` | unit | The seed, the shared handler, the error bodies, the echo cap, and the method check |
| `internal/versions/registry_test.go` | unit | The registry rules |
| `internal/versions/retirement_test.go` | unit | The `Retirement` header formats and the `Retire` rules |
| `internal/versions/v1/v1_test.go` | unit | The v1 shape and the v1 retirement dates |
| `internal/versions/v2/v2_test.go` | unit | The v2 shape |
| `internal/versions/all/all_test.go` | unit | The generated import list against the folder list |
| `internal/genversions/genversions_test.go` | unit | The generator output |
| `internal/app/app_test.go` | API | Mounting, one fake service across versions, the retirement headers, and the unknown version 404 |
| `internal/app/hardening_test.go` | API | `nosniff` on every response, the mux 404 and 405 included |
| `internal/app/listen_test.go` | unit | The loopback check on `ADDR` |
| `test/system/system_test.go` | system | A live server over real HTTP, including the NFR-001 p95 latency check (p95 measured at 120 µs on the build host) |
| `test/system/server_test.go` | system | The built server exits with status 2 on a non-loopback `ADDR` |
| `test/system/ci_test.go` | system | The pinned runner, Go release, and action SHAs in the workflow |

## Target

90% statement coverage or more for `internal/`. Run `go test -coverpkg=./internal/... ./...` to measure it.
