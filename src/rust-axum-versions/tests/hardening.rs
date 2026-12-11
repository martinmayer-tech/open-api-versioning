//! Covers REQ-001 AC-1 to AC-3 of 0000030: nosniff and the echo cap.

mod common;

use axum::{body::Body, http::Request};
use common::{get, seed_app};
use rust_axum_versions::users::ErrorBody;
use tower::ServiceExt;

async fn nosniff_of(method: &str, path: &str) -> (u16, Option<String>) {
    let request = Request::builder()
        .method(method)
        .uri(path)
        .body(Body::empty())
        .unwrap();
    let response = seed_app().oneshot(request).await.unwrap();
    let header = response
        .headers()
        .get("x-content-type-options")
        .map(|v| v.to_str().unwrap().to_owned());
    (response.status().as_u16(), header)
}

fn message_of(body: &ErrorBody) -> String {
    serde_json::to_value(body).unwrap()["error"]["message"]
        .as_str()
        .unwrap()
        .to_owned()
}

#[tokio::test]
async fn every_response_carries_nosniff() {
    // Covers REQ-001 AC-1.
    for (method, path, status) in [
        ("GET", "/api/v1/users/1", 200),
        ("GET", "/api/v1/users/abc", 400),
        ("POST", "/api/v1/users/1", 405),
        ("GET", "/api/v2/users/999", 404),
        ("GET", "/api/v9/users/1", 404),
        ("GET", "/nothing", 404),
    ] {
        let (got, header) = nosniff_of(method, path).await;
        assert_eq!(got, status, "{method} {path}");
        assert_eq!(header.as_deref(), Some("nosniff"), "{method} {path}");
    }
}

#[tokio::test]
async fn long_id_echo_is_capped_at_64_bytes() {
    // Covers REQ-001 AC-2.
    let (status, body) = get(seed_app(), &format!("/api/v1/users/{}", "a".repeat(200))).await;
    assert_eq!(status, 400);
    assert_eq!(
        body["error"]["message"],
        format!("The id \"{}...\" is not an integer.", "a".repeat(64))
    );
}

#[test]
fn short_id_keeps_the_existing_message() {
    // Covers REQ-001 AC-2.
    assert_eq!(
        message_of(&ErrorBody::invalid_id("abc")),
        "The id \"abc\" is not an integer."
    );
    let exact = "a".repeat(64);
    assert_eq!(
        message_of(&ErrorBody::invalid_id(&exact)),
        format!("The id \"{exact}\" is not an integer.")
    );
}

#[test]
fn cap_stops_before_a_split_character() {
    // Covers REQ-001 AC-3.
    let raw = format!("{}éb", "a".repeat(63));
    assert_eq!(
        message_of(&ErrorBody::invalid_id(&raw)),
        format!("The id \"{}...\" is not an integer.", "a".repeat(63))
    );
}
