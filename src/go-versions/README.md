# go-versions

A Go prototype that serves two major API versions of one users contract side by side. Each version lives in its own package. Each package registers itself in `init()`.

> **Warning:** The prototype has no auth and no rate limiting. Run it on a local host only. Do not expose it to a public network (ADR-0004).

## Layout

```text
cmd/
  server/                    bootstrap
  genversions/               writes all_gen.go
internal/
  users/                     User, Service, SeedStore, and the shared handler
  versions/
    registry.go              Registry, Register and All
    retirement.go            Retirement, Retirements, Retire and AllRetirements
    all/                     generate.go and the generated all_gen.go
    v1/                      v1 factory for /api/v1
    v2/                      v2 factory for /api/v2
  app/                       app.New mounts and wraps each factory. ListenAddr checks ADDR
  genversions/               generator logic
test/system/                 live process tests
docs/                        component docs and openapi-spec.yaml
```

## How registration works

Each `vN` package calls `versions.Register("vN", factory)` in `init()`. Go links only the packages that a build imports. `internal/versions/all/all_gen.go` holds one blank import per `vN` folder, so the binary links every version. `app.New(svc)` mounts each factory under `/api/vN/` and passes it one `users.Service`. A test can pass a fake service.

## How version retirement works

To retire a version, call `versions.Retire` in its `init()`, next to `versions.Register`. The call takes a `versions.Retirement` that holds the deprecation and sunset times. `app.New` wraps the handler of each retiring version. The wrapper sets `Deprecation` and `Sunset` before the version handler runs, so error responses keep them. The app keeps serving the version after the sunset. `internal/versions/v1/v1.go` declares v1's dates (ADR-0021, ADR-0024).

## Run

```bash
go run ./cmd/server
```

The server reads the `ADDR` environment variable. The default is `127.0.0.1:8080`. The host must be `localhost` or a loopback IP. Any other value, `:8080` included, stops the server with exit status 2, because the app has no auth (ADR-0004, ADR-0032). Call `http://127.0.0.1:8080/api/v1/users/1` to read a user.

The app answers 400 `HOST_NOT_ALLOWED` to a request whose host is not `localhost`, `127.0.0.1`, or `[::1]`. The rule guards against DNS rebinding (ADR-0038, ADR-0042). The server sets header read, read, write, and idle timeouts and a 64 KiB header limit.

## Test

```bash
go test ./...
```

## Add a version

1. Create a package folder `internal/versions/vN`, such as `v3`. Its name is `v`, a digit from 1 to 9, then any digits. Give the package an `init()` calling `versions.Register`.
2. Run `go generate ./...` to rewrite `all_gen.go`.

A test compares `all_gen.go` with fresh generator output, so a missed step fails the suite. Another test runs `go list -deps` and fails if one version package imports another.

See `docs/purpose.md` and `docs/interface-contract.md` for the contract.
