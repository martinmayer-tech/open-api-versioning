//! The users core that every version shares: the user, the service trait, the seed, and the error bodies.

use axum::{
    Json,
    http::StatusCode,
    response::{IntoResponse, Response},
};
use serde::Serialize;

use crate::AppState;

/// A user as the service stores it. Each version maps it to its own shape.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct User {
    pub id: u32,
    pub given_name: String,
    pub family_name: String,
}

impl User {
    pub fn new(id: u32, given_name: &str, family_name: &str) -> Self {
        Self {
            id,
            given_name: given_name.into(),
            family_name: family_name.into(),
        }
    }
}

/// Reads users. Every version handler calls it through `AppState`.
pub trait UserService: Send + Sync {
    fn find(&self, id: u32) -> Option<User>;
}

/// The in-memory seed that this component owns (ADR-0019).
pub struct SeedUserService;

impl UserService for SeedUserService {
    fn find(&self, id: u32) -> Option<User> {
        match id {
            1 => Some(User::new(1, "Ada", "Lovelace")),
            2 => Some(User::new(2, "Alan", "Turing")),
            _ => None,
        }
    }
}

/// Accepts 1 to 9 ASCII digits, so every accepted value fits a `u32`.
pub fn parse_user_id(raw: &str) -> Option<u32> {
    let digits_only = (1..=9).contains(&raw.len()) && raw.bytes().all(|b| b.is_ascii_digit());
    if digits_only { raw.parse().ok() } else { None }
}

/// The shared error body: `{"error": {"code": ..., "message": ...}}`.
#[derive(Debug, Serialize)]
pub struct ErrorBody {
    error: Detail,
}

#[derive(Debug, Serialize)]
struct Detail {
    code: &'static str,
    message: String,
}

impl ErrorBody {
    pub fn not_found(id: u32) -> Self {
        Self::new("USER_NOT_FOUND", format!("No user has id {id}."))
    }

    pub fn invalid_id(raw: &str) -> Self {
        Self::new("INVALID_ID", format!("The id \"{raw}\" is not an integer."))
    }

    fn new(code: &'static str, message: String) -> Self {
        Self {
            error: Detail { code, message },
        }
    }
}

/// Parses the raw id, reads the user, and returns 200 with the version's shape, 400, or 404.
pub fn respond<T: Serialize>(
    state: &AppState,
    raw_id: &str,
    shape: impl Fn(&User) -> T,
) -> Response {
    let Some(id) = parse_user_id(raw_id) else {
        return (StatusCode::BAD_REQUEST, Json(ErrorBody::invalid_id(raw_id))).into_response();
    };
    match state.users.find(id) {
        Some(user) => Json(shape(&user)).into_response(),
        None => (StatusCode::NOT_FOUND, Json(ErrorBody::not_found(id))).into_response(),
    }
}

#[cfg(test)]
mod tests;
