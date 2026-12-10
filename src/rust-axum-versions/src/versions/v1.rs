//! Version 1: a user with one `name` field. This file references no other version.

use axum::{
    Router,
    extract::{Path, State, rejection::PathRejection},
    response::Response,
    routing::get,
};
use serde::Serialize;

use crate::{ApiVersion, AppState, Retirement, users};

/// `build.rs` finds this type by the file name `v1.rs`.
pub struct Version;

impl ApiVersion for Version {
    /// Deprecated 2026-12-01T00:00:00Z, sunset 2027-06-30T23:59:59Z (ADR-0021).
    const RETIREMENT: Option<Retirement> = Some(Retirement::new(1_796_083_200, 1_814_399_999));

    fn routes() -> Router<AppState> {
        Router::new().route("/users/{id}", get(get_user))
    }
}

#[derive(Serialize)]
struct UserV1 {
    id: u32,
    name: String,
}

async fn get_user(State(state): State<AppState>, path: Result<Path<String>, PathRejection>) -> Response {
    users::respond(&state, path, |user| UserV1 {
        id: user.id,
        name: format!("{} {}", user.given_name, user.family_name),
    })
}
