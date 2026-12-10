//! Covers REQ-001 AC-1 to AC-3 and REQ-002 AC-2 and AC-3: the retirement headers on each response.

use axum::{
    Json, Router,
    body::Body,
    http::{HeaderMap, Method, Request},
    routing::get,
};
use rust_axum_versions::{
    ApiVersion, AppState, Retirement, app, build_app, users::SeedUserService, versions,
    with_retirements,
};
use serde_json::json;
use tower::ServiceExt;

const DEPRECATION: &str = "@1796083200";
const SUNSET: &str = "Wed, 30 Jun 2027 23:59:59 GMT";

async fn send(router: Router, method: Method, path: &str) -> (u16, HeaderMap) {
    let request = Request::builder()
        .method(method)
        .uri(path)
        .body(Body::empty())
        .expect("valid request");
    let response = router.oneshot(request).await.expect("the router answers");
    (response.status().as_u16(), response.headers().clone())
}

fn header<'a>(headers: &'a HeaderMap, name: &str) -> Option<&'a str> {
    headers
        .get(name)
        .map(|v| v.to_str().expect("an ASCII header"))
}

#[tokio::test]
async fn every_v1_response_carries_both_headers() {
    // Covers REQ-001 AC-1 and AC-2, with the fallback 404 and the 405.
    let cases = [
        (Method::GET, "/api/v1/users/1", 200),
        (Method::GET, "/api/v1/users/999", 404),
        (Method::GET, "/api/v1/users/abc", 400),
        (Method::GET, "/api/v1/nothing", 404),
        (Method::POST, "/api/v1/users/1", 405),
    ];
    for (method, path, status) in cases {
        let (got, headers) = send(app(AppState::new(SeedUserService)), method, path).await;
        assert_eq!(got, status, "{path}");
        assert_eq!(header(&headers, "deprecation"), Some(DEPRECATION), "{path}");
        assert_eq!(header(&headers, "sunset"), Some(SUNSET), "{path}");
    }
}

#[tokio::test]
async fn other_paths_carry_neither_header() {
    // Covers REQ-001 AC-3, REQ-002 AC-3, and risk R-002 (/api/v10/).
    let paths = [
        "/api/v2/users/1",
        "/api/v9/users/1",
        "/api/v10/users/1",
        "/api/v1x/users/1",
        "/api/v1",
        "/api/v1.0/users/1",
        "/api/v01/users/1",
        "/api/V1/users/1",
        "/other/v1/users/1",
    ];
    for path in paths {
        let (_, headers) = send(app(AppState::new(SeedUserService)), Method::GET, path).await;
        assert_eq!(header(&headers, "deprecation"), None, "{path}");
        assert_eq!(header(&headers, "sunset"), None, "{path}");
    }
}

/// A version 3 that lives only in this test, as a new `v3.rs` file would.
struct V3;

impl ApiVersion for V3 {
    const RETIREMENT: Option<Retirement> = Some(Retirement::new(1_893_456_000, 1_924_992_000));

    fn routes() -> Router<AppState> {
        Router::new().route("/ping", get(|| async { Json(json!({"version": 3})) }))
    }
}

#[tokio::test]
async fn a_declared_version_carries_its_own_dates() {
    // Covers REQ-002 AC-2: a version that sets RETIREMENT gets its headers.
    let mut found = versions::all();
    found.push((3, V3::routes()));
    let mut retiring = versions::retirements();
    retiring.push((3, V3::RETIREMENT));
    let router = with_retirements(build_app(AppState::new(SeedUserService), found), retiring);

    let (status, headers) = send(router, Method::GET, "/api/v3/ping").await;
    assert_eq!(status, 200);
    assert_eq!(header(&headers, "deprecation"), Some("@1893456000"));
    assert_eq!(
        header(&headers, "sunset"),
        Some("Wed, 01 Jan 2031 00:00:00 GMT")
    );
}

#[test]
fn only_v1_retires() {
    // Covers REQ-002 AC-1: v1 sets RETIREMENT and v2 keeps the default.
    let declared: Vec<u32> = versions::retirements()
        .into_iter()
        .filter_map(|(n, r)| r.map(|_| n))
        .collect();
    assert_eq!(declared, vec![1]);
}
