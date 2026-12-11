//! Covers REQ-003 AC-1 and AC-2 of 0000030: discovery takes regular files only and lists misnamed ones.

#[path = "../build/discover.rs"]
mod discover;

use std::{fs, path::PathBuf};

fn scratch_dir(name: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("rust-axum-safety-{name}-{}", std::process::id()));
    let _ = fs::remove_dir_all(&dir);
    fs::create_dir_all(&dir).unwrap();
    fs::write(dir.join("v1.rs"), "").unwrap();
    dir
}

#[test]
fn a_symlinked_version_file_fails_discovery() {
    // Covers REQ-003 AC-1.
    let dir = scratch_dir("link");
    let outside = dir.with_extension("outside.rs");
    fs::write(&outside, "").unwrap();
    std::os::unix::fs::symlink(&outside, dir.join("v3.rs")).unwrap();
    let error = discover::discover(&dir).unwrap_err();
    assert!(error.to_string().contains("v3.rs"), "{error}");
    fs::remove_dir_all(&dir).unwrap();
    fs::remove_file(&outside).unwrap();
}

#[test]
fn a_folder_named_like_a_version_fails_discovery() {
    // Covers REQ-003 AC-1.
    let dir = scratch_dir("folder");
    fs::create_dir(dir.join("v5.rs")).unwrap();
    let error = discover::discover(&dir).unwrap_err();
    assert!(error.to_string().contains("v5.rs"), "{error}");
    fs::remove_dir_all(&dir).unwrap();
}

#[test]
fn misnamed_lists_each_name_that_fails_the_rule() {
    // Covers REQ-003 AC-2.
    let dir = scratch_dir("misnamed");
    for name in [
        "v01.rs",
        "V2.rs",
        "v1.0.rs",
        "v99999999999.rs",
        "mod.rs",
        "notes.md",
    ] {
        fs::write(dir.join(name), "").unwrap();
    }
    let mut found = discover::misnamed(&dir).unwrap();
    found.sort();
    assert_eq!(found, ["V2.rs", "v01.rs", "v1.0.rs", "v99999999999.rs"]);
    assert_eq!(discover::discover(&dir).unwrap(), vec![1]);
    fs::remove_dir_all(&dir).unwrap();
}

#[test]
fn the_real_versions_folder_has_no_misnamed_file() {
    // Covers REQ-003 AC-2.
    let dir = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("src/versions");
    assert!(discover::misnamed(&dir).unwrap().is_empty());
}
