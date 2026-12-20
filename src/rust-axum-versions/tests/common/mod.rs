//! Calls the app in process and returns the status and the JSON body.

// Some test binaries use only part of this helper.
#[allow(dead_code)]
pub mod scratch;

use axum::{Router, body::Body, http::Request};
use http_body_util::BodyExt;
use rust_axum_versions::{AppState, app, users::SeedUserService};
use serde_json::Value;
use tower::ServiceExt;

pub fn seed_app() -> Router {
    app(AppState::new(SeedUserService))
}

/// Sends `GET path`. The body is `Value::Null` when it is empty.
pub async fn get(router: Router, path: &str) -> (u16, Value) {
    let request = Request::get(path)
        .body(Body::empty())
        .expect("valid request");
    let response = router.oneshot(request).await.expect("the router answers");
    let status = response.status().as_u16();
    let bytes = response
        .into_body()
        .collect()
        .await
        .expect("a readable body")
        .to_bytes();
    let body = if bytes.is_empty() {
        Value::Null
    } else {
        serde_json::from_slice(&bytes).expect("a JSON body")
    };
    (status, body)
}
