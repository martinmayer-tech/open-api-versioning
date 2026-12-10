# Security Report - rust-axum-versions

**Skill:** [validate-and-accept](../../ravintio-north-star/skills/ravintio-validate-and-accept/SKILL.md)
**Feature:** 0000007-rust-axum-versions
**Wave:** not waved
**Version:** 0.7.0

> It is advisory. The review makes no code changes. All findings need human review before action.

## Summary

**Overall Risk Assessment:** low for the stated local prototype use. Medium for production use.
**Components Reviewed:** rust-axum-versions.
**Review Scope:** code review, build script review, dependency audit, CI workflow review, threat model.

Counts by severity: critical 0, high 0, medium 3, low 9, informational 7.

The app serves one read-only `GET` route per version over a hard-coded in-memory seed. It has no database, no file access, no outbound calls and no credentials. ADR-0004 accepts the lack of auth.

The review found no critical or high issue. Two medium findings concern reach from outside the loopback trust boundary. No code guards a public bind, and no host filter blocks DNS rebinding. The third medium finding concerns slow and idle connections. The server sets no header read timeout and no connection cap.

The build script cannot carry a crafted file name into the generated module list. It writes only the parsed `u32` and an escaped folder path. It does follow a symlink or a folder that bears a version name, though.

The reviewer copied the component to a scratch folder and ran `cargo build` with cargo 1.100.1. The probes used `ADDR=127.0.0.1:18130` and ports 18131 to 18134. One `ADDR` test bound `127.0.0.1:80` for about two seconds, outside the agreed range. The `timeout` command stopped it. The reviewer stopped every server, and `/proc/net/tcp` then showed ports 80 and 18130 to 18140 closed. The reviewer checked every file:line cite below with `grep -n` against the scratch copy.

## Findings

All paths sit under `src/rust-axum-versions/` unless they start with `.github/`, `docs/adr/` or `plan/`.

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | medium | config | rust-axum-versions | `src/app.rs:49-51` returns the raw `ADDR` value, and `src/main.rs:7` hands it to `TcpListener::bind`. `ADDR=0.0.0.0:18131` listened on `00000000:46D3`, which is every interface. A call to the host address `192.0.2.2:18131` returned 200 and user 1. The start line at `src/app.rs:55` names the bound address, but nothing warns. `bind` also resolves host names, so `ADDR=localhost:18132` bound `127.0.0.1`. A name that resolves to a public address would open that interface. As root, `ADDR=127.0.0.1:80` bound a privileged port. An empty, bare-IP or garbage `ADDR` stopped the start with `InvalidInput` and exit 1. So a typo fails closed. With no auth (S-009), a public bind exposes every route. | Parse `ADDR` as a `SocketAddr` and refuse names. Refuse a non-loopback address unless a second explicit flag allows it, or at least log a warning. Keep the README warning at `README.md:5`. | open |
| S-002 | medium | config | rust-axum-versions | The app accepts any `Host` value. `Host: evil.example` returned 200 and user 1. An HTTP/1.1 request with no `Host` also returned 200, although RFC 9112 asks for 400. Two `Host` headers returned 200. An absolute-form target `http://evil.example/api/v1/users/1` returned 200. axum and hyper apply no host allow-list. A web page that a developer opens can use DNS rebinding to reach `127.0.0.1:8080` as its own origin. It can then read every response. The data is synthetic, so the impact today is small. A future private route would inherit the gap. | Add a middleware layer that answers 400 when `Host` is not `localhost`, `127.0.0.1` or `[::1]` with the bound port. Add a live server test for a foreign `Host`. | open |
| S-003 | medium | availability | rust-axum-versions | `src/app.rs:56` calls `axum::serve` with no timer, timeout or connection cap. A connection that sent a partial header block stayed open for 45 seconds, the full probe window. A connection that sent nothing also stayed open for 45 seconds. The server accepted 500 idle connections at once and still answered a new request. The process limit is 20000 open files. A slowloris client can hold every descriptor and stop the service. One 450 KB header passed and returned 200. 200 headers returned 431. | Serve through `hyper_util` with a timer and a header read timeout. Add a request timeout and a concurrency limit from `tower` or `tower-http`. Put a proxy in front of any shared deployment. | open |
| S-004 | low | injection | rust-axum-versions | `src/users/mod.rs:72` puts the raw id into the 400 message, and line 89 returns it. serde_json escapes `"`, `\` and C0 control characters. It leaves `<`, `>`, DEL, U+2028 and every other non-ASCII character raw. `%3Cimg%20src=x%20onerror=alert(1)%3E` came back raw inside the JSON string. `1%0D%0AX-Injected:%201` came back as escaped `\r\n` and added no header. `1%00` came back as `\u0000`. The type is `application/json`, so a current browser does not run the tag. The string cannot leave the JSON value. hyper caps the URI near 64 KB. A 65500 character id came back in a 65574 byte body, and a 66000 character id got 414. 21600 `%01` sequences in a 64800 byte request gave a 129674 byte body. That doubles the request size. The app logs no request, so log injection does not apply. A ten digit id gets the message "is not an integer", which misleads. | Cap the echoed value at 64 characters or drop it from the message. Escape `<`, `>` and non-ASCII characters if the echo stays. Reword the message to "is not a valid id". | open |
| S-005 | low | config | rust-axum-versions | No response carries `X-Content-Type-Options: nosniff` or `Cache-Control`. The app adds no header layer. Combined with S-004, an old browser could sniff a 400 body as HTML. No response carries a `Server` header, so the stack stays unnamed. | Add `nosniff` through `tower-http` `SetResponseHeaderLayer` or a small `map_response` layer. | open |
| S-006 | low | data-exposure | rust-axum-versions | `GET /api/v1/users/%FF%FE` returned 400 `text/plain` with the body ``Invalid URL: Invalid UTF-8 in `id` ``. That is axum's own `Path` rejection. It breaks `docs/interface-contract.md:24`, which promises the JSON error body for any other value. It also names the route parameter and the framework style. A raw `0xFF` byte in the request line got an empty 400 from hyper. No probe caused a 500. | Take `Result<Path<String>, PathRejection>` in `src/versions/v1.rs:28` and `src/versions/v2.rs:30`. Map the rejection to the `INVALID_ID` body. Add a test for a non-UTF-8 id. | mitigated in P3: `users::respond` maps the rejection, and `tests/v1.rs` and `tests/v2.rs` cover it |
| S-007 | low | iac | rust-axum-versions | `build/discover.rs:17-18` accepts every directory entry with a matching name, whatever its type. The reviewer added a symlink `src/versions/v3.rs` to a file outside the component. The build mounted it, and `GET /api/v3/users/1` returned that file's text. A folder named `v5.rs` and a dangling symlink `v8.rs` also joined the list. Git stores symlinks, so a pull request can mount code from any path. A reviewer who reads only the diff of `src/versions/` would see a link, not code. | Read `symlink_metadata` and accept regular files only. Fail the build on a symlink or folder with a version name. | open |
| S-008 | low | iac | rust-axum-versions | `build/discover.rs:11` drops a number that overflows `u32`, so `v4294967296.rs` and `v99999999999.rs` vanish with no message. Line 18 drops a name that is not UTF-8. `v1.0.rs`, `v01.rs`, `V2.rs` and `v2.RS` also vanish. `tests/convention.rs:54` checks good and bad names, but the build prints no warning. A misnamed file leaves a version unserved with a green build. | Print `cargo::warning` for each name that starts with `v` or `V` and ends `.rs` but fails the rule. | open |
| S-009 | low | auth | rust-axum-versions | `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` have no auth and no rate limit (`src/versions/v1.rs:18`, `src/versions/v2.rs:18`). Anyone who reaches the port can enumerate ids. ADR-0004 accepts this for local use. The data is two synthetic records. | Keep the README warning. Add auth, a rate limit and connection limits before any shared deployment. Supersede ADR-0004 then. | accepted |
| S-010 | low | config | rust-axum-versions | The app serves plain HTTP only. `Cargo.toml:10-13` pulls in no TLS crate. On loopback this is normal practice. Any shared deployment would send traffic in clear text. | Terminate TLS at a proxy before any shared deployment. Add HSTS for that deployment only. | accepted for local use |
| S-011 | low | iac | rust-axum-versions | `.github/workflows/rust-axum-versions.yml:33` and `:72` pin `actions/checkout` to `11d5960a...`. `git ls-remote` shows that SHA is `v4.4.0`, but the comment names the moving `v4`. Line 39 pins `dtolnay/rust-toolchain` to the current `master` and `v1` tip, which matches. Lines 45 and 50 match `v2.90.19` and `v2.9.3`. Line 88 pins `osv-scanner-action` to the `v2.7.1` commit. That commit runs `docker://ghcr.io/google/osv-scanner-action:v2.7.1` by tag, not digest. So the SHA pin does not freeze the scanner binary. Lines 26 and 65 use `ubuntu-latest`. Line 22 sets `cancel-in-progress: true`, so a second push to `main` can cancel the first scan. `rust-cache` saves a cache from pull request runs by default. GitHub scopes that cache to the pull request ref. | Change the checkout comment to `v4.4.0`. Set `cancel-in-progress` to false for push events on `main`. Set `save-if` to save on `main` only. Accept the image tag or run the scanner binary by checksum. | open |
| S-012 | low | dependency | rust-axum-versions | The OSV scan runs in CI only. The review host cannot reach `api.osv.dev`, so no local scan ran. The guard at workflow line 81 fails below 20 locked packages. `Cargo.lock` holds 52. The scan result on this branch is only as current as the last CI run. | Treat a green `scan` job as the release gate. Record the scan date in the build assessment. Rerun the workflow on a schedule. | open |
| S-013 | informational | injection | rust-axum-versions | The generated module list takes no text from a file name. `build/discover.rs:7-11` accepts ASCII digits only and keeps the parsed `u32`. Lines 32-33 write the folder path through `{:?}`, which yields an escaped Rust string literal. A harness ran the code on a folder whose name held `"`, `\`, a newline, `}]` and U+202E. The literal compiled and resolved to the real path. The highest number, `v4294967295.rs`, rendered as `pub mod v4294967295`. `build.rs:11` prints `rerun-if-changed` for the folder. | None. | mitigated |
| S-014 | informational | dependency | rust-axum-versions | `cargo update --dry-run` locked no new package. The only newer compatible release it named was `matchit` 0.8.6. axum 0.8.9 pins `matchit = "=0.8.4"`. `cargo search` shows axum 0.8.9, hyper 1.13.1, hyper-util 0.1.22, tokio 1.54.1, serde 1.0.230, serde_json 1.0.157, http 1.6.0 and httparse 1.10.1 as the newest releases. The lock holds no `h2`, so HTTP/2 is off. An HTTP/2 preface got no reply. `build.rs` uses only the standard library. CI passes `--locked` at workflow lines 58 and 62. | Take the next axum release for its `matchit` bump. | mitigated |
| S-015 | informational | injection | rust-axum-versions | `src/app.rs:39` nests each router under the literal `/api/vN`. `v01`, `V1`, `v1.0`, `v-1`, `v0`, `v3`, `v99999999999`, `v2.0.0`, `v+1` and `v2a` each returned 404 with no body. So did `v1%00`, `v1%2F`, `v%FF` and a zero-width space. axum matches the encoded path, so `/api/%76%31/users/1` returned 404 too. `?api-version=2` did not override the path. No crafted version caused a 500 or a log entry. | None. A proxy that decodes paths before it routes would see `/api/v1` there. Keep path rules in one layer. | mitigated |
| S-016 | informational | config | rust-axum-versions | `POST`, `PUT`, `DELETE`, `PATCH`, `PROPFIND`, `TRACE` and an unknown `FOO` method returned 405 with `Allow: GET,HEAD`. `CONNECT` and `OPTIONS *` returned 404. `HEAD` returned 200 with a length and no body. `OPTIONS` and a preflight from `http://evil.example` returned 405 with no `Access-Control-Allow-Origin`. So the browser blocks the cross-origin read, apart from S-002. A request with both `Content-Length` and chunked encoding got a clean 405. `Accept: application/xml` still returned JSON. | None. | mitigated |
| S-017 | informational | data-exposure | rust-axum-versions | `src/app.rs:41` answers every unknown path with 404 and an empty body. That covers `/`, `/.env`, `/favicon.ico`, `/api/v1/users` and `/api/v1/users/1/../2`. No probe found a path to a panic, and no response held a trace. The app adds no panic layer, so a future panic would drop the connection. A bad `ADDR` prints an `io::Error` debug line to standard error only. The server logs no request, so an operator has no audit trail. | Add request logging through `tracing` before any shared deployment. | mitigated |
| S-018 | informational | injection | rust-axum-versions | `src/users/mod.rs:50` accepts one to nine ASCII digits, so every accepted value fits a `u32`. Full-width digits, `+1`, `..`, `%2E%2E`, `a%2Fb` and `1;a=b` returned the 400 `INVALID_ID` body. axum does not strip matrix parameters. `1/` and `//1` returned 404. `0001` returned user 1, a read-only alias of a valid id. No `Set-Cookie` header appeared. | Accept the leading zero alias. | mitigated |
| S-019 | informational | auth | rust-axum-versions | A grep of the component for keys, tokens, passwords and private key headers found no hit. The workflow references no `secrets.` value. It sets `contents: read` (line 18) and `persist-credentials: false` (lines 35, 74). It uses `pull_request`, not `pull_request_target`. `.gitignore:1` lists `target/` only. It ignores no `.env` file. | Add `.env` to `.gitignore` before any feature needs a secret. | mitigated |

## Dependency Audit

The OSV scan runs in CI only, because the review host cannot reach `api.osv.dev`. The reviewer checked crates.io for currency with `cargo search` and `cargo update --dry-run`. The table lists the crates that face the network or ship in the binary.

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| axum | 0.8.9 | not scanned locally | low | accept-risk. Newest release |
| axum-core | 0.5.6 | not scanned locally | low | accept-risk. Newest release |
| hyper | 1.13.1 | not scanned locally | low | accept-risk. Newest release |
| hyper-util | 0.1.22 | not scanned locally | low | accept-risk. Newest release |
| httparse | 1.10.1 | not scanned locally | low | accept-risk. Newest release |
| http | 1.6.0 | not scanned locally | low | accept-risk. Newest release |
| tokio | 1.54.1 | not scanned locally | low | accept-risk. Newest release |
| matchit | 0.8.4 | not scanned locally | low | accept-risk. axum pins it. 0.8.6 and 0.9.2 exist |
| serde, serde_json | 1.0.230, 1.0.157 | not scanned locally | low | accept-risk. Newest releases |
| tower | 0.5.3 | not scanned locally | low | accept-risk. Newest release |
| cargo-llvm-cov (CI only) | 0.9.4 | not scanned | low | accept-risk. Not shipped |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Public exposure of a dev server | Operator sets `ADDR=0.0.0.0:8080` or a public host name | rust-axum-versions | low | high | Loopback default, README warning, start line names the address | No check or warning at start (S-001) |
| Cross-origin read of the local API | DNS rebinding from a web page to `127.0.0.1:8080` | rust-axum-versions | low | low | Synthetic data, no CORS headers | No host filter (S-002) |
| Connection exhaustion | Slowloris or many idle sockets | rust-axum-versions | medium | medium | Loopback bind | No timeout or connection cap (S-003) |
| Injection through the id | Crafted path value in `INVALID_ID` | rust-axum-versions | low | low | JSON escaping, JSON content type, 64 KB URI cap | Raw `<` and `>`, no length cap, no `nosniff` (S-004, S-005) |
| Error format drift | Non-UTF-8 id hits axum's plain-text rejection | rust-axum-versions | medium | low | Mitigated in P3 | `users::respond` maps the rejection (S-006) |
| Hidden code in a version file | Pull request adds a symlink `src/versions/vN.rs` | build script | low | medium | Code review | Build accepts symlinks and folders (S-007) |
| Silent loss of a version | Misnamed or oversized version file | build script | medium | low | Convention test on names | No build warning (S-008) |
| Id enumeration or request flood | Scripted `GET` calls to `/api/vN/users/{id}` | rust-axum-versions | medium | low | Two synthetic records, loopback bind | No auth or rate limit (S-009) |
| CI supply chain | Moved tag, new runner image or new scanner image | CI workflow | low | medium | SHA pins, read-only token, no persisted credentials | Floating comment, image tag (S-011) |

## Risk Register Cross-Reference

| Row | Verdict | Evidence |
|-----|---------|----------|
| R-001 build.rs skips a bad name | open, partly mitigated | `tests/convention.rs:54` checks good and bad names. The build still prints no warning. Oversized numbers and non-UTF-8 names also vanish (S-008). |
| R-002 version file without `Version` | open, accepted | The README and ADR-0018 state the convention. The review did not retest the compiler error. A folder or dangling symlink with a version name now joins the list too (S-007). |
| R-003 stale version list | mitigated | `build.rs:11` prints `rerun-if-changed` for the folder, and Cargo scans a folder path for changes. |
| R-004 dependency advisory | open, partly mitigated | CI runs the OSV scan at workflow lines 86-91. No local scan ran. Every direct crate is the newest release (S-012, S-014). |
| R-005 bind to every interface | partly mitigated | The default bind was 127.0.0.1 only. `ADDR` still opens every interface without a warning (S-001). `docs/risk.md:12` rates likelihood low, but the register says medium. |
| A-001 crates.io reachable | open | The build, the tests and `cargo update` all need crates.io. |

The register has no row for S-002, S-003 or S-007. `docs/risk.md:12` rates public exposure impact medium. This review rates it high, because S-009 leaves every route open.

## Recommendations

Ordered by priority (critical first):

1. Add a header read timeout, a request timeout and a connection cap (S-003).
2. Add a host filter for the loopback names and a live server test for a foreign `Host` (S-002).
3. Refuse or warn on a non-loopback `ADDR`, and parse it as a socket address (S-001).
4. Done in P3: `users::respond` maps `PathRejection` to the JSON `INVALID_ID` body (S-006).
5. Cap the echoed id and add `nosniff` (S-004, S-005).
6. Reject symlinks and folders in `build/discover.rs`, and warn on a skipped name (S-007, S-008).
7. Add risk rows for S-002, S-003 and S-007, and align the R-005 likelihood with `docs/risk.md`.
8. Fix the checkout pin comment, set `cancel-in-progress` to false on `main`, and limit cache saves to `main` (S-011).
9. Before any shared deployment, add auth, rate limits, TLS and request logging, then supersede ADR-0004 (S-009, S-010, S-017).
