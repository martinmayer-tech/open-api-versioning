# Verification report (0000038-go-improvement)

## Set-up

- The agent built `cmd/server` with `go build` and started it with `ADDR=127.0.0.1:18426`. It stopped the process by its PID afterwards.
- `curl` and `nc` sent each request over real HTTP or a raw TCP socket.
- The agent ran `cmd/genversions` with `go run` against a scratch copy of `internal/versions`.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Foreign host | HTTP API | verified | `Host: evil.example` on `/api/v1/users/1` got 400 `HOST_NOT_ALLOWED`, with `nosniff`, `Deprecation`, and `Sunset` |
| REQ-001 AC-2 Loopback hosts | HTTP API | verified | `localhost`, `127.0.0.1`, and `[::1]`, each with a port, got 200 on `/api/v2/users/1` |
| REQ-001 AC-3 Absolute-form target | HTTP API, raw TCP | verified | `GET http://attacker.example/api/v1/users/1` with `Host: localhost` got the app 400 `HOST_NOT_ALLOWED` body. Two `Host` headers got the Go server 400 |
| REQ-002 AC-1 Non-canonical ids | HTTP API | verified | `01`, `+1`, `0`, and `2147483648` got 400 `INVALID_ID` with the 1 to 2147483647 message. Id `1` got 200 |
| REQ-002 AC-2 Server limits | Test run | not-verifiable | A live probe cannot read the timeouts from outside. `TestNewServerSetsLimits` passed on the values in `internal/app/server.go` |
| REQ-003 AC-1 Unknown retirement | Test run | not-verifiable | The panic fires at wiring time inside the process. `TestNewWithPanicsOnUnregisteredRetirement` passed |
| REQ-003 AC-2 Bad name | CLI | verified | `genversions` on a folder set with `v01` exited 1, named the folder, and wrote no file. Without `v01` it exited 0 and wrote both imports |
| REQ-004 AC-1 Versions stay apart | Test run | verified | `TestVersionPackagesImportNoOtherVersion` ran the real `go list -deps` on `v1` and `v2` and passed |
| REQ-004 AC-2 Planted import fails | Test run | verified | `TestIsolationCheckCatchesPlantedModule` built a scratch module where `v2` imports `v1`. The check reported the import |
| REQ-004 AC-3 Main only | File inspection | verified | `.github/workflows/go-versions.yml` lists `[ main ]` for push and pull request, and no `master` |

## Observation

The `genversions` error repeats its prefix: `genversions: genversions: folder ...`. The security report lists it as a low finding.
