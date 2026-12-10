# go-versions

A Go prototype that serves two major API versions of one users contract side by side. Each version lives in its own package. Each package registers itself in `init()`.

> **Warning:** The prototype has no auth and no rate limiting. Run it on a local host only. Do not expose it to a public network (ADR-0004).

## Layout

```text
cmd/
  server/                    bootstrap
  genversions/               writes all_gen.go
internal/
  users/                     User, Service, SeedStore and the shared handler
  versions/
    registry.go              Registry, Register and All
    all/                     generate.go and the generated all_gen.go
    v1/                      v1 factory for /api/v1
    v2/                      v2 factory for /api/v2
  app/                       app.New mounts each factory
  genversions/               generator logic
test/system/                 live process tests
docs/                        component docs and openapi-spec.yaml
```

## How registration works

Each `vN` package calls `versions.Register("vN", factory)` in `init()`. Go links only the packages that a build imports. `internal/versions/all/all_gen.go` holds one blank import per `vN` folder, so the binary links every version. `app.New(svc)` mounts each factory under `/api/vN/` and passes it one `users.Service`. A test can pass a fake service.

## Run

```bash
go run ./cmd/server
```

The server reads the `ADDR` environment variable. The default is `127.0.0.1:8080`. Call `http://127.0.0.1:8080/api/v1/users/1` to read a user.

## Test

```bash
go test ./...
```

## Add a version

1. Create `internal/versions/vN` with a package that has an `init()` calling `versions.Register`.
2. Run `go generate ./...` to rewrite `all_gen.go`.

A test compares `all_gen.go` with fresh generator output, so a missed step fails the suite.

See `docs/purpose.md` and `docs/interface-contract.md` for the contract.
