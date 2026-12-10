//! The app: the version trait, the shared state, and the router that nests every version.

use std::sync::Arc;

use axum::{Router, http::StatusCode};

use crate::users::UserService;

/// The router state. One service reaches every version handler.
#[derive(Clone)]
pub struct AppState {
    pub users: Arc<dyn UserService>,
}

impl AppState {
    pub fn new(users: impl UserService + 'static) -> Self {
        Self {
            users: Arc::new(users),
        }
    }
}

/// Each `src/versions/vN.rs` file holds a `Version` type that implements this trait.
pub trait ApiVersion {
    fn routes() -> Router<AppState>;
}

/// Builds the app from every version that `build.rs` found.
pub fn app(state: AppState) -> Router {
    build_app(state, crate::versions::all())
}

/// Nests each version router under `/api/vN`. Any other path returns 404 with an empty body.
pub fn build_app(state: AppState, versions: Vec<(u32, Router<AppState>)>) -> Router {
    versions
        .into_iter()
        .fold(Router::new(), |router, (n, routes)| {
            router.nest(&format!("/api/v{n}"), routes)
        })
        .fallback(|| async { StatusCode::NOT_FOUND })
        .with_state(state)
}
