//! Covers REQ-004 AC-2: `serde_json` is a test dependency only.

/// Returns the entry names under the `[name]` table of `manifest`.
fn table_keys<'a>(manifest: &'a str, name: &str) -> Vec<&'a str> {
    let header = format!("[{name}]");
    let mut keys = Vec::new();
    let mut inside = false;
    for line in manifest.lines().map(str::trim) {
        if line.starts_with('[') {
            inside = line == header;
        } else if inside && let Some((key, _)) = line.split_once('=') {
            keys.push(key.trim());
        }
    }
    keys
}

#[test]
fn serde_json_is_a_dev_dependency_only() {
    let manifest = include_str!("../Cargo.toml");
    assert!(table_keys(manifest, "dev-dependencies").contains(&"serde_json"));
    assert!(!table_keys(manifest, "dependencies").contains(&"serde_json"));
}

#[test]
fn table_keys_reads_one_table() {
    let manifest = "[a]\nx = 1\n[b]\ny = 2\n# note\n";
    assert_eq!(table_keys(manifest, "a"), ["x"]);
    assert_eq!(table_keys(manifest, "b"), ["y"]);
}
