# Risk - go-versions

**Overall level:** low

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| A stale `all_gen.go` hides a new version | medium | medium | A test compares the file with fresh generator output (ADR-0008) |
| A `vN` package misses its `init()` call | low | low | The version mounts no route, so an API test of it gets a 404. `Register` panics on a bad name, a nil factory, or a duplicate |
| Go moves past the declared release | low | low | CI installs Go 1.27.5 and checks `go env GOVERSION` (ADR-0032) |
| A dependency gains a known high CVE | low | medium | The component has no runtime dependencies, and `govulncheck` runs in CI |
| Someone exposes the app to a public network | low | medium | The server refuses a non-loopback `ADDR` (ADR-0032) |
| A planted `vN` package runs its `init()` at start | low | medium | Code review on every change. ADR-0032 accepts it |
