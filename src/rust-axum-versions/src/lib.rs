//! One axum app that serves each major API version from its own file.

pub mod app;
pub mod retirement;
pub mod users;
pub mod versions;

pub use app::{
    ApiVersion, AppState, CONNECTION_LIFETIME, DEFAULT_ADDR, HEADER_READ_TIMEOUT, MAX_CONNECTIONS,
    app, build_app, check_addr, is_local_host, listen_addr, local_only, serve, serve_with,
    with_nosniff, with_retirements,
};
pub use retirement::Retirement;
