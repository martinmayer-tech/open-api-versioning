# Risk - go-versions

**Overall level:** low

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| A stale `all_gen.go` hides a new version | medium | medium | A test compares the file with fresh generator output (ADR-0008) |
| A `vN` package misses its `init()` call | low | low | `Register` panics on a bad name, a nil factory or a duplicate |
| The latest Go release stays unknown | high | low | The code uses no feature newer than Go 1.22 |
| A dependency gains a known high CVE | low | medium | The component has no runtime dependencies, and `govulncheck` runs in P3 and in CI |
| Someone exposes the app to a public network | low | medium | The README warns that no auth exists (ADR-0004) |
