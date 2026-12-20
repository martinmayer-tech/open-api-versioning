---
title: "ADR 0042: Go review findings closed"
summary: "Row 26 resolves all 9 findings of backlog entry 0000046. It adds a host rule and a test that proves the versions stay apart."
status: "proposed"
component: "go-versions"
version: "0.27.0"
---
# ADR-0042 - Go review findings closed

**Feature:** 0000038-go-improvement
**Decided by:** agent
**Date:** 2026-12-20T20:29:37Z

## Context

The code review sweep filed 9 findings for the Go prototype in backlog entry 0000046, all low or info. ADR-0038 sets the closure rule and the host rule. The comparison lists no Go test that proves the versions stay apart, and ADR-0037 counts that guard.

## Decision

- GO-01: a handler wrapper answers 400 `HOST_NOT_ALLOWED` unless `r.Host` is `localhost`, `127.0.0.1`, or `[::1]`, with an optional port from 1 to 65535. Go sets `r.Host` from an absolute-form target and refuses two `Host` headers itself, so one check covers both cases.
- Wrapper order: `nosniff` wraps the retirement headers, which wrap the host check, which wraps the mux. The host 400 keeps both header sets. The retirement match runs on the cleaned path, and the server sends `OPTIONS *` to the handler.
- GO-02: an id is 1 to 2147483647 with no sign or leading zero, the range FastAPI and NestJS accept. The 400 message names that range and still quotes at most 64 bytes of the id.
- GO-03: a tested builder sets header read, read, write, and idle timeouts and a 64 KiB header limit on the server.
- GO-04: `NewWith` panics and names a retirement that has no registered factory.
- GO-06: the registry and the generator take `v`, then 1 to 9, then digits.
- GO-05, GO-07, GO-08: the workflow triggers on `main` only, each `main` package calls a tested `run` function, and table tests cover each listed case.
- GO-09: P3 checks each action SHA against its tag with `git ls-remote`.
- A test runs `go list -deps` on each version package and fails if one imports another.
- Row 31 refreshes the Go guard evidence in `evidence.json`, because the metrics component owns that file.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Keep the id 400 text | No contract text change | The text calls `001` and an overflow "not an integer", which is wrong | GO-02 asks for a correct message |
| Check the raw `Host` header | Matches the other prototypes | Misses the authority of an absolute-form target | `r.Host` covers both |
| A `go/parser` import walk | No subprocess | Misses build tags and generated files | `go list` reports what the build links |

## Consequences

**Positive:**
- The Go prototype meets the shared host rule.
- Go proves all three guard kinds once row 31 refreshes the evidence.

**Negative:**
- A client that sent `001` or `+1` gets 400.

**Risks:**
- `evidence.json` lists the Go isolation guard as missing until row 31.

## Related ADRs

- ADR-0032 - related-to
- ADR-0037 - related-to
- ADR-0038 - related-to
- ADR-0041 - related-to
