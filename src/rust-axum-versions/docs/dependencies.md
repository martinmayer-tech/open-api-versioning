# Dependencies - rust-axum-versions

## Component dependencies

None. The component calls no other component and no component calls it.

## Runtime libraries

- `axum` 0.8.9 for the router, the path extractor, state, and JSON responses.
- `tokio` 1.54 with the `macros`, `rt-multi-thread`, `net`, `sync`, and `time` features. It runs the server, binds the listener, and caps connections.
- `hyper` 1.13 with the `http1` and `server` features, and `hyper-util` 0.1 with the `tokio` and `service` features. `serve()` uses them to set a header read timeout. axum already pulled both into `Cargo.lock` (ADR-0036).
- `serde` 1.0 with the `derive` feature. axum's `Json` writes the response and error bodies with it.
- `httpdate` 1.0.3 formats the `Sunset` header as an HTTP date. `hyper` already pulled it into `Cargo.lock`, so the lock gains no crate (ADR-0028).

## Development libraries

- `tower` 0.5 with the `util` feature. Tests call the router in process through `oneshot`.
- `http-body-util` 0.1 reads the response body in tests.
- `tokio` with the `io-util` feature lets the live server test write raw HTTP requests.
- `serde_json` 1.0 reads the JSON bodies in tests. The app still links it through axum's `Json` (ADR-0045).

## Notes

The build script uses only the standard library. `Cargo.lock` pins every crate version. `rust-version = "1.100"` in `Cargo.toml` fails the build on an older toolchain. CI scans `Cargo.lock` with OSV-Scanner. The Cargo tool `cargo-llvm-cov` measures line coverage and fails below 90%. It is not a crate dependency (ADR-0020).
