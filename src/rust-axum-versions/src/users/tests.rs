use super::*;
use serde_json::json;

#[test]
fn seed_holds_ada_and_alan() {
    let seed = SeedUserService;
    let ada = seed.find(1).unwrap();
    assert_eq!(
        (ada.id, ada.given_name.as_str(), ada.family_name.as_str()),
        (1, "Ada", "Lovelace")
    );
    let alan = seed.find(2).unwrap();
    assert_eq!(
        (alan.given_name.as_str(), alan.family_name.as_str()),
        ("Alan", "Turing")
    );
}

#[test]
fn seed_has_no_other_user() {
    assert!(SeedUserService.find(0).is_none());
    assert!(SeedUserService.find(3).is_none());
    assert!(SeedUserService.find(999).is_none());
}

#[test]
fn parse_accepts_one_to_nine_digits() {
    assert_eq!(parse_user_id("1"), Some(1));
    assert_eq!(parse_user_id("0001"), Some(1));
    assert_eq!(parse_user_id("999999999"), Some(999_999_999));
}

#[test]
fn parse_rejects_everything_else() {
    for raw in [
        "",
        "abc",
        "1a",
        "-1",
        "+1",
        " 1",
        "1 ",
        "1\n",
        "1.0",
        "1e3",
        "1234567890",
        "١",
    ] {
        assert_eq!(parse_user_id(raw), None, "{raw:?}");
    }
}

#[test]
fn not_found_body_names_the_id() {
    let body = serde_json::to_value(ErrorBody::not_found(999)).unwrap();
    assert_eq!(
        body,
        json!({"error": {"code": "USER_NOT_FOUND", "message": "No user has id 999."}})
    );
}

#[test]
fn invalid_id_body_quotes_the_raw_value() {
    let body = serde_json::to_value(ErrorBody::invalid_id("abc")).unwrap();
    assert_eq!(
        body,
        json!({"error": {"code": "INVALID_ID", "message": "The id \"abc\" is not an integer."}})
    );
}
