//! Covers REQ-003 AC-3 of 0000030 and REQ-004 AC-1 of 0000042: the pinned, scheduled workflow.

use std::{fs, path::PathBuf};

fn workflow() -> String {
    fs::read_to_string(
        PathBuf::from(env!("CARGO_MANIFEST_DIR"))
            .join("../../.github/workflows/rust-axum-versions.yml"),
    )
    .unwrap()
}

#[test]
fn workflow_is_pinned_and_scheduled() {
    let text = workflow();
    assert_eq!(text.matches("runs-on: ubuntu-26.04").count(), 2);
    assert!(!text.contains("ubuntu-latest"));
    assert!(text.contains("cancel-in-progress: ${{ github.ref != 'refs/heads/main' }}"));
    assert!(text.contains("schedule:\n    - cron: '"));
    assert!(text.contains("save-if: ${{ github.ref == 'refs/heads/main' }}"));
    assert!(text.contains("osv-scanner-action"));
    assert_eq!(text.matches("# v4.4.0\n").count(), 2);
}

#[test]
fn every_action_pins_a_full_sha() {
    let text = workflow();
    let uses: Vec<&str> = text.lines().filter(|l| l.contains("uses:")).collect();
    assert!(!uses.is_empty());
    for line in uses {
        let (_, after) = line.split_once('@').unwrap();
        let (sha, comment) = after.split_once(" # ").unwrap();
        assert_eq!(sha.len(), 40, "{line}");
        assert!(sha.bytes().all(|b| b.is_ascii_hexdigit()), "{line}");
        assert!(comment.starts_with('v'), "{line}");
    }
}

#[test]
fn push_and_pull_request_trigger_on_main_only() {
    // Covers REQ-004 AC-1.
    let text = workflow();
    assert_eq!(text.matches("    branches: [ main ]\n").count(), 2);
    assert!(!text.contains("master"));
}
