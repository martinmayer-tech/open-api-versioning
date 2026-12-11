//! The file convention: `build.rs` and the convention tests share this code.
// Each file that includes this module uses a subset of it.
#![allow(dead_code)]

use std::{fs, io, path::Path};

/// Returns N for a name `vN.rs`, where N has no leading zero.
pub fn version_of(file_name: &str) -> Option<u32> {
    let digits = file_name.strip_prefix('v')?.strip_suffix(".rs")?;
    let valid = !digits.starts_with('0')
        && !digits.is_empty()
        && digits.bytes().all(|b| b.is_ascii_digit());
    if valid { digits.parse().ok() } else { None }
}

/// Lists the versions in `dir`, in order. A symlink or folder with a version name is an
/// error, so a pull request can't mount code from outside the folder (ADR-0036).
pub fn discover(dir: &Path) -> io::Result<Vec<u32>> {
    let mut versions = Vec::new();
    for entry in fs::read_dir(dir)? {
        let entry = entry?;
        let Some(v) = entry.file_name().to_str().and_then(version_of) else {
            continue;
        };
        if !fs::symlink_metadata(entry.path())?.file_type().is_file() {
            return Err(io::Error::other(format!(
                "{} is not a regular file, so it can't be a version",
                entry.path().display()
            )));
        }
        versions.push(v);
    }
    versions.sort_unstable();
    Ok(versions)
}

/// Lists each name in `dir` that looks like a version file but fails the `vN.rs` rule,
/// such as `v01.rs`, `V2.rs`, or a number past `u32` (ADR-0036).
pub fn misnamed(dir: &Path) -> io::Result<Vec<String>> {
    let mut names = Vec::new();
    for entry in fs::read_dir(dir)? {
        let name = entry?.file_name().to_string_lossy().into_owned();
        let looks_like_version =
            name.starts_with(['v', 'V']) && name.to_ascii_lowercase().ends_with(".rs");
        if looks_like_version && version_of(&name).is_none() {
            names.push(name);
        }
    }
    Ok(names)
}

/// Writes the module declarations and `all()` for the versions in `dir`.
pub fn render(dir: &Path, versions: &[u32]) -> String {
    let mut out = String::new();
    for v in versions {
        let path = dir.join(format!("v{v}.rs"));
        out += &format!(
            "#[path = {:?}]\npub mod v{v};\n",
            path.display().to_string()
        );
    }
    out += "\n/// Every version, in order, with its router.\n";
    out += "pub fn all() -> Vec<(u32, axum::Router<crate::AppState>)> {\n    vec![\n";
    for v in versions {
        out += &format!("        ({v}, <v{v}::Version as crate::ApiVersion>::routes()),\n");
    }
    out += "    ]\n}\n";
    out += "\n/// Every version, in order, with its retirement or `None`.\n";
    out += "pub fn retirements() -> Vec<(u32, Option<crate::Retirement>)> {\n    vec![\n";
    for v in versions {
        out += &format!("        ({v}, <v{v}::Version as crate::ApiVersion>::RETIREMENT),\n");
    }
    out += "    ]\n}\n";
    out
}
