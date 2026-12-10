//! Covers REQ-003 AC-1 to AC-3: version files join by file name, and one service reaches every version.

mod common;

#[path = "../build/discover.rs"]
mod discover;

use std::{fs, path::PathBuf};

use axum::{Json, Router, routing::get};
use common::{get as call, seed_app};
use rust_axum_versions::{
    ApiVersion, AppState, app, build_app,
    users::{User, UserService},
    versions,
};
use serde_json::{Value, json};

/// A version 3 that lives only in this test, as a new `v3.rs` file would.
struct V3;

impl ApiVersion for V3 {
    fn routes() -> Router<AppState> {
        Router::new().route(
            "/users/{id}",
            get(|| async { Json(json!({"id": 1, "version": 3})) }),
        )
    }
}

struct GraceHopper;

impl UserService for GraceHopper {
    fn find(&self, id: u32) -> Option<User> {
        (id == 1).then(|| User::new(1, "Grace", "Hopper"))
    }
}

fn scratch_dir(name: &str, files: &[&str]) -> PathBuf {
    let dir =
        std::env::temp_dir().join(format!("rust-axum-versions-{name}-{}", std::process::id()));
    let _ = fs::remove_dir_all(&dir);
    fs::create_dir_all(&dir).unwrap();
    for file in files {
        fs::write(dir.join(file), "").unwrap();
    }
    dir
}

#[tokio::test]
async fn new_version_file_mounts_itself() {
    // Covers REQ-003 AC-1
    let files = [
        "v1.rs", "v2.rs", "v3.rs", "v01.rs", "V4.rs", "v.rs", "v5.txt", "mod.rs", "notes.md",
        "v6a.rs",
    ];
    let dir = scratch_dir("ac1", &files);
    assert_eq!(discover::discover(&dir).unwrap(), vec![1, 2, 3]);
    let generated = discover::render(&dir, &[1, 2, 3]);
    assert!(generated.contains("pub mod v3;"));
    assert!(generated.contains("(3, <v3::Version as crate::ApiVersion>::routes()),"));
    assert!(generated.contains("(3, <v3::Version as crate::ApiVersion>::RETIREMENT),"));
    fs::remove_dir_all(&dir).unwrap();

    let mut found = versions::all();
    found.push((3, V3::routes()));
    let router = build_app(AppState::new(GraceHopper), found);
    assert_eq!(
        call(router, "/api/v3/users/1").await,
        (200, json!({"id": 1, "version": 3}))
    );
}

#[test]
fn discovery_sorts_by_number() {
    // Covers REQ-003 AC-1
    let dir = scratch_dir("order", &["v10.rs", "v2.rs", "v1.rs"]);
    assert_eq!(discover::discover(&dir).unwrap(), vec![1, 2, 10]);
    fs::remove_dir_all(&dir).unwrap();
}

#[test]
fn the_app_holds_exactly_the_two_version_files() {
    // Covers REQ-003 AC-1
    let dir = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("src/versions");
    assert_eq!(discover::discover(&dir).unwrap(), vec![1, 2]);
    let numbers: Vec<u32> = versions::all().into_iter().map(|(n, _)| n).collect();
    assert_eq!(numbers, vec![1, 2]);
}

#[test]
fn no_version_file_references_another() {
    // Covers REQ-003 AC-1
    let dir = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("src/versions");
    for n in discover::discover(&dir).unwrap() {
        let text = fs::read_to_string(dir.join(format!("v{n}.rs"))).unwrap();
        for other in discover::discover(&dir)
            .unwrap()
            .into_iter()
            .filter(|o| *o != n)
        {
            assert!(
                !text.contains(&format!("v{other}::")),
                "v{n}.rs references v{other}"
            );
        }
        assert!(
            !text.contains("versions::"),
            "v{n}.rs reaches into the versions module"
        );
    }
}

#[tokio::test]
async fn unknown_version_returns_404() {
    // Covers REQ-003 AC-2
    for path in [
        "/api/v9/users/1",
        "/api/v01/users/1",
        "/api/V1/users/1",
        "/api/v1/users",
        "/",
    ] {
        assert_eq!(call(seed_app(), path).await, (404, Value::Null), "{path}");
    }
}

#[tokio::test]
async fn one_service_swap_replaces_every_version() {
    // Covers REQ-003 AC-3
    let state = AppState::new(GraceHopper);
    assert_eq!(
        call(app(state.clone()), "/api/v1/users/1").await,
        (200, json!({"id": 1, "name": "Grace Hopper"}))
    );
    assert_eq!(
        call(app(state), "/api/v2/users/1").await,
        (
            200,
            json!({"id": 1, "givenName": "Grace", "familyName": "Hopper"})
        )
    );
}
