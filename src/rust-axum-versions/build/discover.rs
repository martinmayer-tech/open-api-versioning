//! The file convention: `build.rs` and the convention tests share this code.

use std::{fs, io, path::Path};

/// Returns N for a name `vN.rs`, where N has no leading zero.
pub fn version_of(file_name: &str) -> Option<u32> {
    let digits = file_name.strip_prefix('v')?.strip_suffix(".rs")?;
    let valid = !digits.starts_with('0')
        && !digits.is_empty()
        && digits.bytes().all(|b| b.is_ascii_digit());
    if valid { digits.parse().ok() } else { None }
}

/// Lists the versions in `dir`, in order.
pub fn discover(dir: &Path) -> io::Result<Vec<u32>> {
    let mut versions = Vec::new();
    for entry in fs::read_dir(dir)? {
        if let Some(v) = entry?.file_name().to_str().and_then(version_of) {
            versions.push(v);
        }
    }
    versions.sort_unstable();
    Ok(versions)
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
