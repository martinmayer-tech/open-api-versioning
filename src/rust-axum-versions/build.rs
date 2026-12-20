//! Finds each `src/versions/vN.rs` file and writes the version list (ADR-0018).

#[path = "build/discover.rs"]
mod discover;

use std::{env, fs, path::PathBuf};

fn main() {
    let dir = PathBuf::from(env::var("CARGO_MANIFEST_DIR").expect("cargo sets CARGO_MANIFEST_DIR"))
        .join("src/versions");
    println!("cargo::rerun-if-changed={}", dir.display());
    // A misnamed file stops the build, since a warning is easy to miss (ADR-0040).
    let versions = discover::check(&dir).unwrap_or_else(|error| panic!("{error}"));
    let out = PathBuf::from(env::var("OUT_DIR").expect("cargo sets OUT_DIR")).join("versions.rs");
    fs::write(out, discover::render(&dir, &versions)).expect("OUT_DIR is writable");
}
