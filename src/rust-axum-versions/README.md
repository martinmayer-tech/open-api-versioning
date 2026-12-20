# rust-axum-versions

An axum 0.8 prototype on Rust 1.100 that serves two major API versions of one users contract side by side. Each version lives in its own file. A build script finds each version file and the app nests its router under `/api/vN`.

> **Warning:** The prototype has no auth and no rate limiting. Run it on a local host only. Do not expose it to a public network (ADR-0004).

## Layout

```text
build.rs                 runs the discovery rule and writes versions.rs to OUT_DIR
build/discover.rs        the file convention, shared by build.rs and three test files
src/
  lib.rs                 exports the modules and the app builder
  main.rs                binds 127.0.0.1:8080, or the loopback address in ADDR. It exits 2 on any other address
  app.rs                 ApiVersion, AppState, the app builders, the nosniff and host layers, check_addr, and serve
  retirement.rs          Retirement, the deprecation and sunset times
  users/mod.rs           User, UserService, SeedUserService, parse_user_id, ErrorBody, respond
  users/tests.rs         unit tests for the seed, the id parser, and the error bodies
  versions/mod.rs        includes the generated module list, all(), and retirements()
  versions/v1.rs         Version, its RETIREMENT, and UserV1 for /api/v1
  versions/v2.rs         Version and UserV2 for /api/v2
tests/
  common/mod.rs          calls the app in process
  common/scratch.rs      a temp folder that removes itself when the test ends
  v1.rs, v2.rs           per-version contract
  convention.rs          discovery rule, unknown versions, and one service swap
  isolation.rs           no version file names another
  retirement.rs          Retirement header formats
  retirement_headers.rs  retirement headers on each response
  live_server.rs         real HTTP calls and the p95 latency check
  hardening.rs           nosniff and the echo cap
  local_only.rs          the address rule, the JSON host 400, and the slow client limits
  server.rs              the connection cap, the bind failure, the connection lifetime, the default wrapper, and a live binary
  manifest.rs            serde_json stays a test dependency
  discovery_safety.rs    symlinks, folders, and the misnamed-file build failure
  workflow.rs            the pinned, scheduled workflow
docs/                    component docs and openapi-spec.yaml
Cargo.toml               axum, hyper, hyper-util, httpdate, tokio, and serde on edition 2024, with serde_json for tests
```

## How versioning works

Rust has no runtime reflection, so the build script does the discovery (ADR-0018). `build.rs` lists each file in `src/versions/` whose name matches `v[1-9][0-9]*.rs`. It skips `mod.rs` and other helper files. A `.rs` name that starts with `v` or `V` and holds a digit but breaks the rule fails the build. Examples are `v01.rs` and `V3.rs` (ADR-0045). A symlink or folder with a version name fails the build (ADR-0036).

For each match, `build.rs` writes a `#[path]` module declaration to `OUT_DIR/versions.rs`. It also writes `versions::all()`, a list of version number and router in version order. `versions/mod.rs` includes that file.

Each version file holds a `pub struct Version` that implements the `ApiVersion` trait. Its `routes()` function returns the version's own router. `app()` nests each router under `/api/vN`. A fallback returns 404 with an empty body for any other path.

One `AppState` value holds an `Arc<dyn UserService>`. axum passes it to each version handler as state. The binary builds it from `SeedUserService`. A test passes a fake service to `app()`.

axum matches the literal path segment, so the app has no version aliases. `/api/v01` and `/api/V1` return 404.

## How version retirement works

To retire a version, set `const RETIREMENT: Option<Retirement>` on the `Version` type in its file. `Retirement::new` takes the deprecation and sunset times as Unix seconds. A sunset that does not follow the deprecation fails the build. `build.rs` writes `versions::retirements()`, which lists each version's constant. The `with_retirements` middleware wraps the whole router. After the router answers, it sets `Deprecation` and `Sunset` on each response whose path starts with a retiring `/api/vN/`. Error responses carry them too. The app keeps serving the version after the sunset. `src/versions/v1.rs` declares v1's dates (ADR-0021, ADR-0028).

## Install

Install Rust 1.100 or later with `rustup`. Cargo downloads the crates from crates.io on the first build.

## Run

```bash
cargo run
```

Run the command from the component folder. The app binds `127.0.0.1:8080`. To bind another address, set `ADDR`, as in `ADDR=127.0.0.1:9000 cargo run`. To read a user, call `http://127.0.0.1:8080/api/v1/users/1`.

The app exits with status 2 on an `ADDR` that is not a loopback IP and port, such as `0.0.0.0:8080`. It answers 400 with a JSON `HOST_NOT_ALLOWED` body to a `Host` other than `localhost`, `127.0.0.1`, or `[::1]` (ADR-0045). A port in `Host` is optional and runs from 1 to 65535. It closes a connection that takes over 10 seconds to send its headers. It holds at most 256 connections and closes each one after 60 seconds (ADR-0036, ADR-0045).

## Test

```bash
cargo test
```

To check coverage, install `cargo-llvm-cov` and the `llvm-tools` component. Then run this command:

```bash
cargo llvm-cov --fail-under-lines 90
```

The command runs the tests and fails below 90% line coverage.

## Add a version

1. Create the file `src/versions/vN.rs`.
2. Add a `pub struct Version` that implements `ApiVersion`, with a router that serves `/users/{id}`.

No other file changes. `build.rs` finds the file on the next build, and `app()` nests its router under `/api/vN`. A file that lacks a `Version` type fails the build with a compiler error.

See `docs/purpose.md` and `docs/interface-contract.md` for the contract.
