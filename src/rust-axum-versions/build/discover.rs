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

/// True when a name tries to be a version file: it starts with `v` or `V`, ends in `.rs` in any
/// case, and its stem holds a digit of any script. So `validate.rs` is a helper, not an attempt.
fn is_version_attempt(name: &str) -> bool {
    let lower = name.to_ascii_lowercase();
    let Some(stem) = lower.strip_suffix(".rs") else {
        return false;
    };
    stem.starts_with('v') && stem.chars().any(char::is_numeric)
}

/// Lists each name in `dir` that tries to be a version file but fails the `vN.rs` rule,
/// such as a leading zero, a capital, or a number past `u32` (ADR-0036).
pub fn misnamed(dir: &Path) -> io::Result<Vec<String>> {
    let mut names = Vec::new();
    for entry in fs::read_dir(dir)? {
        let name = entry?.file_name().to_string_lossy().into_owned();
        if is_version_attempt(&name) && version_of(&name).is_none() {
            names.push(name);
        }
    }
    names.sort();
    Ok(names)
}

/// Discovers the versions in `dir` and fails, naming each file, when any name is misnamed.
/// A misnamed file would otherwise serve nothing and pass in silence (ADR-0040).
pub fn check(dir: &Path) -> io::Result<Vec<u32>> {
    let versions = discover(dir)?;
    let names = misnamed(dir)?;
    if names.is_empty() {
        return Ok(versions);
    }
    Err(io::Error::other(format!(
        "{} holds misnamed version files: {}. A version file is named v, then 1 to 9, \
         then digits, then .rs in lower case",
        dir.display(),
        names
            .iter()
            .map(|name| format!("{name:?}"))
            .collect::<Vec<_>>()
            .join(", ")
    )))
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
