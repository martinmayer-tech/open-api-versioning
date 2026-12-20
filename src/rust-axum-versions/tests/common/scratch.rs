//! A scratch folder that a test owns and that disappears when the test ends.

use std::{
    fs,
    path::{Path, PathBuf},
    sync::atomic::{AtomicU32, Ordering},
};

static NEXT: AtomicU32 = AtomicU32::new(0);

/// Removes its folder on drop, so a failed assertion leaves nothing behind.
pub struct Scratch {
    dir: PathBuf,
}

impl Scratch {
    /// Creates an empty folder whose path holds the name, the process id and a counter.
    /// So parallel tests in one or more test binaries never share a folder.
    pub fn new(name: &str) -> Self {
        let n = NEXT.fetch_add(1, Ordering::Relaxed);
        let dir = std::env::temp_dir().join(format!(
            "rust-axum-scratch-{name}-{}-{n}",
            std::process::id()
        ));
        // `create_dir` fails on an existing path, so a planted symlink cannot redirect the writes.
        fs::create_dir(&dir).expect("a new folder in the temp folder");
        Scratch { dir }
    }

    /// Creates the folder and an empty file for each name.
    pub fn with_files(name: &str, files: &[&str]) -> Self {
        let scratch = Self::new(name);
        for file in files {
            scratch.touch(file);
        }
        scratch
    }

    /// Writes an empty file with this name.
    pub fn touch(&self, file: &str) {
        fs::write(self.dir.join(file), "").expect("the scratch folder is writable");
    }

    pub fn path(&self) -> &Path {
        &self.dir
    }
}

impl Drop for Scratch {
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.dir);
    }
}
