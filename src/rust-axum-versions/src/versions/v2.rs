//! Version 2: a user with `givenName` and `familyName`. This file references no other version.

use axum::{
    Router,
    extract::{Path, State},
    response::Response,
    routing::get,
};
use serde::Serialize;

use crate::{ApiVersion, AppState, users};

/// `build.rs` finds this type by the file name `v2.rs`.
pub struct Version;

impl ApiVersion for Version {
    fn routes() -> Router<AppState> {
        Router::new().route("/users/{id}", get(get_user))
    }
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct UserV2 {
    id: u32,
    given_name: String,
    family_name: String,
}

async fn get_user(State(state): State<AppState>, Path(raw_id): Path<String>) -> Response {
    users::respond(&state, &raw_id, |user| UserV2 {
        id: user.id,
        given_name: user.given_name.clone(),
        family_name: user.family_name.clone(),
    })
}
