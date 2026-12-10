//! One axum app that serves each major API version from its own file.

pub mod app;
pub mod users;
pub mod versions;

pub use app::{ApiVersion, AppState, app, build_app};
