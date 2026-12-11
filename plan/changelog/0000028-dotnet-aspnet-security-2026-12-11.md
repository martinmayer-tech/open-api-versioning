# Changelog (0000028-dotnet-aspnet-security, 11 Dec 2026)

**Feature:** ASP.NET security findings
**Version:** 0.19.0
**PR:** [#22](https://github.com/martinmayer-tech/open-api-versioning/pull/22). The north-star skill sets the link in its post-merge commit

## What changed

- `LoopbackUrls` checks each configured server address. `Program` exits with status 2 on one that is not loopback.
- Host filtering allows `localhost`, `127.0.0.1`, and `[::1]`. A foreign or empty `Host` gets a 400.
- A startup filter puts `nosniff` ahead of the host filter, so every response carries it. Kestrel sends no `Server` header.
- The `INVALID_ID` message quotes at most 64 bytes of the rejected id, in whole characters, then `...`.
- The workflow runs on `ubuntu-26.04` with SDK band `10.0.4xx`, checks the band, and lists the runtimes. CI never cancels a run on `main`.
- ADR-0034 records the outcome of each finding. The component version is 0.7.0.

## Why

Backlog 0000021 held 6 open findings from the 0000005 security review. ADR-0029 sets one hardening baseline for every prototype. This row closes the ASP.NET entry.

## Deviations

- The default host filter answers before the app's own middleware, so `nosniff` moved into a startup filter that runs first.
- CI pins the SDK band, not an exact patch, so each run gets the newest servicing runtime. ADR-0034 records why.
- The P2 docs check counted `decisions-index.md` as pending. Its ADR-0034 row lands at ship.

## Validation results

- 439 tests pass across seven components in a clean clone. The coverage gate in `Api.Tests.csproj` passes.
- Live checks verified 8 of 8 acceptance criteria against the built app.
- Security review: 6 findings fixed. No finding sits above low.

## Skipped phases

None.
