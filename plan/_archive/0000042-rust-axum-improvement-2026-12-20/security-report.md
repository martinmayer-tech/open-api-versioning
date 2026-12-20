# Security report (0000042-rust-axum-improvement)

A read-only subagent reviewed `src/rust-axum-versions` in a scratch copy. It sent raw TCP probes to the release binary and to a small-cap server on loopback ports, and stopped each process by its PID.

## Findings

| Finding | Location | Severity | Mitigation |
|---------|----------|----------|------------|
| A client that pipelines requests and never reads the responses held a connection slot past the header timeout | `src/app.rs` | Low | Fixed in P3: each connection closes after 60 seconds. `a_held_connection_closes_at_its_lifetime` covers it |
| The binary test could leave a child process running after a panic | `tests/server.rs` | Low | Fixed in P3: a drop guard stops the child |
| Scratch folders used predictable names with remove then create, so a planted symlink could redirect writes | `tests/common/scratch.rs` | Low | Fixed in P3: `create_dir` fails on an existing path |
| Some names still pass the misnamed-file check in silence, such as `v1.rs.bak` or a fullwidth V | `build/discover.rs` | Info | Accepted under ADR-0045. None of them compiles or serves |
| The build error printed raw file names, so a newline could forge a build-log line | `build/discover.rs` | Info | Fixed in P3: the message quotes each name. A test plants a newline. Cargo directive injection did not work |
| The isolation test misses spaced paths, `include_bytes!`, and built paths | `tests/isolation.rs` | Info | Accepted. It is a convention check, not a security boundary |
| Retirement headers follow the `/api/vN/` prefix, so `/api/v1/./users/1` carries them on a 404 | `src/app.rs` | Info | Accepted. The prefix rule is the documented intent |
| The absolute-form check ignores the scheme | `src/app.rs` | Info | Accepted. The host rule reads only the authority |

## Probes

- Host: the app sent the byte-exact 89-byte JSON 400 for bad ports, IPv6 variants, `127.1`, hex IPv4, userinfo, non-ASCII, and empty, missing, or repeated hosts.
- `OPTIONS *` and `CONNECT` with a foreign host got the JSON 400. Forwarded headers did not change the decision.
- A random fuzz of 3 million inputs found no unexpected accept and no panic in `is_local_host`.
- Paths: no probe got a 500. The echo cap holds at 64 bytes on a character boundary.
- Limits: the header timeout closed silent and idle connections near 10 seconds. With 300 silent connections, a new request waited until slots freed.
- Build: a planted `v01.rs`, `V2.rs`, and Arabic-Indic digit name failed the build. `validate.rs` built.

## Supply chain

- OSV returned no advisory for any of the 51 crates in `Cargo.lock`. A control query on an old hyper returned 6.
- `serde_json` reaches the runtime tree only through axum.
- All five action SHAs match their tags, including two annotated tags that peel to the pin.
- No credential appears in the component or workflow.

## Risk register

- R-001: the check flags only names with v and a digit, and `validate.rs` builds. Mitigated.
- R-002: the cap test bounds every wait. It passed in each run and the clean clone. Mitigated.
- R-003: the JSON 400 body is a fixed string, and tests compare it byte for byte. Mitigated.

## Overall rating

Low. No critical, high, or medium finding remains open.
