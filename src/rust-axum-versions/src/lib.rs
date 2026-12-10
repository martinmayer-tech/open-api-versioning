//! One axum app that serves each major API version from its own file.

pub mod app;
pub mod retirement;
pub mod users;
pub mod versions;

pub use app::{
    ApiVersion, AppState, DEFAULT_ADDR, app, build_app, listen_addr, serve, with_retirements,
};
pub use retirement::Retirement;
