//! Covers REQ-002 AC-2: no version file names another version or reaches outside itself.

#[path = "../build/discover.rs"]
mod discover;

use std::{fs, path::PathBuf};

/// Text that lets a version file reach a sibling module or pull in another file.
const FORBIDDEN: [&str; 5] = [
    "super::",
    "versions::",
    "include!",
    "include_str!",
    "#[path",
];

/// Lists each way `text` reaches another version: a whole identifier for one of `others`,
/// or one of the `FORBIDDEN` forms.
fn problems(text: &str, others: &[u32]) -> Vec<String> {
    let names: Vec<String> = others.iter().map(|m| format!("v{m}")).collect();
    let mut found: Vec<String> = text
        .split(|c: char| !(c.is_alphanumeric() || c == '_'))
        .filter(|word| names.iter().any(|name| name == word))
        .map(|word| format!("names {word}"))
        .collect();
    found.sort();
    found.dedup();
    found.extend(
        FORBIDDEN
            .iter()
            .filter(|form| text.contains(*form))
            .map(|form| format!("uses {form}")),
    );
    found
}

#[test]
fn a_super_import_is_reported() {
    // Covers REQ-002 AC-2.
    let found = problems("use super::v2;\n", &[2]);
    assert!(found.contains(&"uses super::".to_owned()), "{found:?}");
    assert!(found.contains(&"names v2".to_owned()), "{found:?}");
}

#[test]
fn a_crate_path_to_another_version_is_reported() {
    // Covers REQ-002 AC-2.
    let found = problems("use crate::versions::v2::Version;\n", &[2]);
    assert!(found.contains(&"uses versions::".to_owned()), "{found:?}");
    assert!(found.contains(&"names v2".to_owned()), "{found:?}");
}

#[test]
fn an_include_is_reported() {
    // Covers REQ-002 AC-2.
    assert!(problems("include!(\"other.rs\");", &[2]).contains(&"uses include!".to_owned()));
    assert!(
        problems("const T: &str = include_str!(\"x\");", &[2])
            .contains(&"uses include_str!".to_owned())
    );
    assert!(problems("#[path = \"x.rs\"]\nmod x;", &[2]).contains(&"uses #[path".to_owned()));
}

#[test]
fn a_clean_text_has_no_problem() {
    // Covers REQ-002 AC-2.
    let text = "use crate::users::User;\npub struct Version;\n";
    assert!(problems(text, &[2, 3]).is_empty());
}

#[test]
fn a_longer_identifier_is_not_a_version_name() {
    // Covers REQ-002 AC-2.
    let text = "let v10 = 1; struct UserV1; let v1x = 2; let my_v1 = 3;";
    assert!(problems(text, &[1]).is_empty());
}

#[test]
fn no_version_file_references_another() {
    // Covers REQ-002 AC-2 and REQ-003 AC-1.
    let dir = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("src/versions");
    let versions = discover::discover(&dir).unwrap();
    assert!(versions.len() >= 2, "the check needs more than one version");
    for &n in &versions {
        let text = fs::read_to_string(dir.join(format!("v{n}.rs"))).unwrap();
        let others: Vec<u32> = versions.iter().copied().filter(|&o| o != n).collect();
        let found = problems(&text, &others);
        assert!(found.is_empty(), "v{n}.rs: {found:?}");
    }
}
