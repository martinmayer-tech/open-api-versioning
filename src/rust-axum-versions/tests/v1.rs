//! Covers REQ-001 AC-1 to AC-3: the v1 users endpoint.

mod common;

use common::{get, seed_app};
use serde_json::json;

#[tokio::test]
async fn known_user_in_v1_shape() {
    // Covers REQ-001 AC-1
    let (status, body) = get(seed_app(), "/api/v1/users/1").await;
    assert_eq!(status, 200);
    assert_eq!(body, json!({"id": 1, "name": "Ada Lovelace"}));
}

#[tokio::test]
async fn second_seed_user_in_v1_shape() {
    // Covers REQ-001 AC-1
    let (_, body) = get(seed_app(), "/api/v1/users/2").await;
    assert_eq!(body, json!({"id": 2, "name": "Alan Turing"}));
}

#[tokio::test]
async fn unknown_user_returns_error_body() {
    // Covers REQ-001 AC-2
    let (status, body) = get(seed_app(), "/api/v1/users/999").await;
    assert_eq!(status, 404);
    assert_eq!(
        body,
        json!({"error": {"code": "USER_NOT_FOUND", "message": "No user has id 999."}})
    );
}

#[tokio::test]
async fn non_integer_id_rejected() {
    // Covers REQ-001 AC-3
    let (status, body) = get(seed_app(), "/api/v1/users/abc").await;
    assert_eq!(status, 400);
    assert_eq!(body["error"]["code"], "INVALID_ID");
}

#[tokio::test]
async fn non_utf8_id_gets_json_error() {
    // Covers REQ-001 AC-3
    let (status, body) = get(seed_app(), "/api/v1/users/%FF%FE").await;
    assert_eq!(status, 400);
    assert_eq!(
        body,
        json!({"error": {"code": "INVALID_ID", "message": "The id is not valid UTF-8."}})
    );
}
