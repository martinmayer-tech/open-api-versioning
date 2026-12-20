//! Covers REQ-003 AC-1 and AC-2 of 0000030 and REQ-002 AC-1 of 0000042: discovery takes regular
//! files only, and a misnamed version file fails the check.

#[path = "../build/discover.rs"]
mod discover;
#[path = "common/scratch.rs"]
mod scratch;

use std::{fs, path::PathBuf};

use scratch::Scratch;

#[test]
fn a_symlinked_version_file_fails_discovery() {
    // Covers REQ-003 AC-1.
    let dir = Scratch::with_files("link", &["v1.rs"]);
    let outside = Scratch::with_files("link-outside", &["target.rs"]);
    std::os::unix::fs::symlink(outside.path().join("target.rs"), dir.path().join("v3.rs")).unwrap();
    let error = discover::discover(dir.path()).unwrap_err();
    assert!(error.to_string().contains("v3.rs"), "{error}");
}

#[test]
fn a_folder_named_like_a_version_fails_discovery() {
    // Covers REQ-003 AC-1.
    let dir = Scratch::with_files("folder", &["v1.rs"]);
    fs::create_dir(dir.path().join("v5.rs")).unwrap();
    let error = discover::discover(dir.path()).unwrap_err();
    assert!(error.to_string().contains("v5.rs"), "{error}");
}

#[test]
fn misnamed_lists_each_name_that_fails_the_rule() {
    // Covers REQ-003 AC-2 and REQ-002 AC-1.
    let dir = Scratch::with_files(
        "misnamed",
        &[
            "v1.rs",
            "v01.rs",
            "V2.rs",
            "v1.0.rs",
            "vx1.rs",
            "v_1.rs",
            "version1.rs",
            "v\u{661}.rs",
            "v3.RS",
            "v99999999999.rs",
            "validate.rs",
            "vendor.rs",
            "v.rs",
            "mod.rs",
            "notes.md",
            "v4.txt",
        ],
    );
    let mut found = discover::misnamed(dir.path()).unwrap();
    found.sort();
    assert_eq!(
        found,
        [
            "V2.rs",
            "v01.rs",
            "v1.0.rs",
            "v3.RS",
            "v99999999999.rs",
            "v_1.rs",
            "version1.rs",
            "vx1.rs",
            "v\u{661}.rs",
        ]
    );
    assert_eq!(discover::discover(dir.path()).unwrap(), vec![1]);
}

#[test]
fn check_fails_and_names_a_misnamed_file() {
    // Covers REQ-002 AC-1.
    let dir = Scratch::with_files("check-v01", &["v1.rs", "v01.rs"]);
    let error = discover::check(dir.path()).unwrap_err();
    assert!(error.to_string().contains("v01.rs"), "{error}");
}

#[test]
fn check_quotes_each_name_so_it_cannot_forge_a_log_line() {
    // Covers REQ-002 AC-1: a newline in a planted name stays escaped in the message.
    let dir = Scratch::with_files("check-newline", &["v1.rs", "v2\nwarning: forged.rs"]);
    let message = discover::check(dir.path()).unwrap_err().to_string();
    assert!(!message.contains('\n'), "{message}");
    assert!(message.contains("\"v2\\nwarning: forged.rs\""), "{message}");
}

#[test]
fn check_names_every_misnamed_file() {
    // Covers REQ-002 AC-1.
    let dir = Scratch::with_files("check-many", &["v1.rs", "V2.rs", "v\u{661}.rs", "v1.0.rs"]);
    let message = discover::check(dir.path()).unwrap_err().to_string();
    for name in ["V2.rs", "v\u{661}.rs", "v1.0.rs"] {
        assert!(message.contains(name), "{message}");
    }
}

#[test]
fn check_accepts_helper_names_without_a_digit() {
    // Covers REQ-002 AC-1.
    let dir = Scratch::with_files(
        "check-helpers",
        &[
            "v1.rs",
            "v2.rs",
            "validate.rs",
            "vendor.rs",
            "mod.rs",
            "notes.md",
        ],
    );
    assert_eq!(discover::check(dir.path()).unwrap(), vec![1, 2]);
}

#[test]
fn check_still_rejects_a_symlinked_version() {
    // Covers REQ-003 AC-1.
    let dir = Scratch::with_files("check-link", &["v1.rs"]);
    let outside = Scratch::with_files("check-link-outside", &["target.rs"]);
    std::os::unix::fs::symlink(outside.path().join("target.rs"), dir.path().join("v3.rs")).unwrap();
    let error = discover::check(dir.path()).unwrap_err();
    assert!(error.to_string().contains("v3.rs"), "{error}");
}

#[test]
fn the_real_versions_folder_passes_the_check() {
    // Covers REQ-003 AC-2 and REQ-002 AC-1.
    let dir = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("src/versions");
    assert!(discover::misnamed(&dir).unwrap().is_empty());
    assert_eq!(
        discover::check(&dir).unwrap(),
        discover::discover(&dir).unwrap()
    );
}

#[test]
fn the_scratch_folder_disappears_when_dropped() {
    // Covers RS-07: a scratch folder never outlives its test.
    let dir = Scratch::with_files("drop", &["v1.rs"]);
    let path = dir.path().to_path_buf();
    let other = Scratch::new("drop");
    assert_ne!(path, other.path(), "two calls never share a folder");
    drop(dir);
    assert!(!path.exists());
}
