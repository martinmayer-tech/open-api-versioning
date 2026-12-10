//! When a version was deprecated and when it retires (ADR-0021, ADR-0028).

use std::time::{Duration, UNIX_EPOCH};

/// A version's deprecation and sunset times, in Unix seconds.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Retirement {
    deprecated_at: u64,
    sunset_at: u64,
}

impl Retirement {
    /// Panics unless the sunset comes after the deprecation. In a `const` it fails the build.
    pub const fn new(deprecated_at: u64, sunset_at: u64) -> Self {
        assert!(
            sunset_at > deprecated_at,
            "the sunset must come after the deprecation"
        );
        Self {
            deprecated_at,
            sunset_at,
        }
    }

    /// The `Deprecation` value: `@` and Unix seconds (RFC 9745).
    pub fn deprecation_header(&self) -> String {
        format!("@{}", self.deprecated_at)
    }

    /// The `Sunset` value: an HTTP date in GMT (RFC 8594).
    pub fn sunset_header(&self) -> String {
        httpdate::fmt_http_date(UNIX_EPOCH + Duration::from_secs(self.sunset_at))
    }
}
