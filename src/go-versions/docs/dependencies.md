# Dependencies - go-versions

## Component dependencies

None. The component calls no other component and no component calls it.

## Runtime libraries

None. The component uses the Go standard library only, with `net/http` for routing.

## Development libraries

None. `go test` and `net/http/httptest` run the tests.

## Notes

`go.mod` declares `go 1.27` and holds no `require` lines. `govulncheck` runs in CI as a tool outside `go.mod`. `go run` pins it at v1.10.0, and the Go checksum database verifies it (ADR-0032). CI installs Go 1.27.5 exactly.
