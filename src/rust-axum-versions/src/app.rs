//! The app: the version trait, the shared state, and the router that nests every version.

use std::{io, sync::Arc};

use axum::{
    Router,
    extract::Request,
    http::{HeaderValue, StatusCode},
    middleware::{self, Next},
    response::Response,
};
use tokio::net::TcpListener;

use crate::{Retirement, users::UserService};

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
    /// A retiring version sets its deprecation and sunset times here (ADR-0028).
    const RETIREMENT: Option<Retirement> = None;

    fn routes() -> Router<AppState>;
}

/// Builds the app from every version that `build.rs` found. Every response carries `nosniff`.
pub fn app(state: AppState) -> Router {
    with_nosniff(with_retirements(
        build_app(state, crate::versions::all()),
        crate::versions::retirements(),
    ))
}

/// Sets `X-Content-Type-Options: nosniff` on every response of `router` (ADR-0036).
pub fn with_nosniff(router: Router) -> Router {
    router.layer(middleware::map_response(
        |mut response: Response| async move {
            response.headers_mut().insert(
                "x-content-type-options",
                HeaderValue::from_static("nosniff"),
            );
            response
        },
    ))
}

/// Adds `Deprecation` and `Sunset` to every response under `/api/vN/` for each retiring N.
/// The layer wraps the whole router, so fallback and 405 responses carry the headers too.
pub fn with_retirements(router: Router, retirements: Vec<(u32, Option<Retirement>)>) -> Router {
    let retiring: Arc<Vec<(String, HeaderValue, HeaderValue)>> = Arc::new(
        retirements
            .into_iter()
            .filter_map(|(n, retirement)| retirement.map(|r| (n, r)))
            .map(|(n, r)| {
                (
                    format!("/api/v{n}/"),
                    HeaderValue::from_str(&r.deprecation_header()).expect("an ASCII value"),
                    HeaderValue::from_str(&r.sunset_header()).expect("an ASCII value"),
                )
            })
            .collect(),
    );
    router.layer(middleware::from_fn(move |request: Request, next: Next| {
        let retiring = Arc::clone(&retiring);
        async move {
            let found = retiring
                .iter()
                .find(|(prefix, _, _)| request.uri().path().starts_with(prefix.as_str()))
                .map(|(_, deprecation, sunset)| (deprecation.clone(), sunset.clone()));
            let mut response: Response = next.run(request).await;
            if let Some((deprecation, sunset)) = found {
                response.headers_mut().insert("deprecation", deprecation);
                response.headers_mut().insert("sunset", sunset);
            }
            response
        }
    }))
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

/// The address the binary binds when `ADDR` is unset: loopback only.
pub const DEFAULT_ADDR: &str = "127.0.0.1:8080";

/// Returns the `ADDR` value, or `DEFAULT_ADDR` when it is unset.
pub fn listen_addr(from_env: Option<String>) -> String {
    from_env.unwrap_or_else(|| DEFAULT_ADDR.into())
}

/// Serves the app on `listener` until the process stops.
pub async fn serve(listener: TcpListener, state: AppState) -> io::Result<()> {
    eprintln!("rust-axum-versions listening on {}", listener.local_addr()?);
    axum::serve(listener, app(state)).await
}
