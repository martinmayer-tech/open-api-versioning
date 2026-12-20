# Risk - go-versions

**Overall level:** low

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| A stale `all_gen.go` hides a new version | medium | medium | A test compares the file with fresh generator output (ADR-0008) |
| A `vN` package misses its `init()` call | low | low | The version mounts no route, so an API test of it gets a 404. `Register` panics on a bad name, a nil factory, or a duplicate. `NewWith` panics on a retirement with no factory (ADR-0042) |
| Go moves past the declared release | low | low | CI installs Go 1.27.5 and checks `go env GOVERSION` (ADR-0032) |
| A dependency gains a known high CVE | low | medium | The component has no runtime dependencies, and `govulncheck` runs in CI |
| Someone exposes the app to a public network | low | medium | The server refuses a non-loopback `ADDR` (ADR-0032) |
| A DNS rebinding page reads the API | low | medium | The host rule refuses any host but the loopback names (ADR-0042) |
| One version package imports another | low | medium | A test runs `go list -deps` on each version package (ADR-0042) |
| A slow client holds a connection open | low | low | The server sets header read, read, write, and idle timeouts and a 64 KiB header limit (ADR-0042) |
| A planted `vN` package runs its `init()` at start | low | medium | Code review on every change. ADR-0032 accepts it |
