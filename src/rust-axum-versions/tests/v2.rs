//! Covers REQ-002 AC-1 to AC-3: the v2 users endpoint.

mod common;

use common::{get, seed_app};
use serde_json::json;

#[tokio::test]
async fn known_user_in_v2_shape() {
    // Covers REQ-002 AC-1
    let (status, body) = get(seed_app(), "/api/v2/users/1").await;
    assert_eq!(status, 200);
    assert_eq!(
        body,
        json!({"id": 1, "givenName": "Ada", "familyName": "Lovelace"})
    );
}

#[tokio::test]
async fn unknown_user_returns_error_body() {
    // Covers REQ-002 AC-2
    let (status, body) = get(seed_app(), "/api/v2/users/999").await;
    assert_eq!(status, 404);
    assert_eq!(
        body,
        json!({"error": {"code": "USER_NOT_FOUND", "message": "No user has id 999."}})
    );
}

#[tokio::test]
async fn non_integer_id_rejected() {
    // Covers REQ-002 AC-3
    let (status, body) = get(seed_app(), "/api/v2/users/abc").await;
    assert_eq!(status, 400);
    assert_eq!(
        body,
        json!({"error": {"code": "INVALID_ID", "message": "The id \"abc\" is not an integer."}})
    );
}

#[tokio::test]
async fn non_utf8_id_gets_json_error() {
    // Covers REQ-002 AC-3
    let (status, body) = get(seed_app(), "/api/v2/users/%FF%FE").await;
    assert_eq!(status, 400);
    assert_eq!(body["error"]["code"], "INVALID_ID");
}
