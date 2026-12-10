# Test Coverage - go-versions

**Statement coverage of `internal/`:** 100.0% (target 90% or more)

**Test count:** 33 top-level tests, all passing

## Test files

| Location | Level | Covers |
|----------|-------|--------|
| `internal/users/users_test.go` | unit | The seed, the shared handler, the error bodies and the method check |
| `internal/versions/registry_test.go` | unit | The registry rules |
| `internal/versions/retirement_test.go` | unit | The `Retirement` header formats and the `Retire` rules |
| `internal/versions/v1/v1_test.go` | unit | The v1 shape and the v1 retirement dates |
| `internal/versions/v2/v2_test.go` | unit | The v2 shape |
| `internal/versions/all/all_test.go` | unit | The generated import list against the folder list |
| `internal/genversions/genversions_test.go` | unit | The generator output |
| `internal/app/app_test.go` | API | Mounting, one fake service across versions, the retirement headers, and the unknown version 404 |
| `test/system/system_test.go` | system | A live server over real HTTP, including the NFR-001 p95 latency check (p95 measured at 120 µs on the build host) |

## Target

90% statement coverage or more for `internal/`. Run `go test -coverpkg=./internal/... ./...` to measure it.
