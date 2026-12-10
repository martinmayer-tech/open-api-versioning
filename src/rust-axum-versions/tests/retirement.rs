//! The `Retirement` header formats (REQ-002 AC-1).

use rust_axum_versions::Retirement;

const DEPRECATED: u64 = 1_796_083_200; // 2026-12-01T00:00:00Z
const SUNSET: u64 = 1_814_399_999; // 2027-06-30T23:59:59Z

#[test]
fn deprecation_is_unix_seconds_with_an_at_sign() {
    // Covers REQ-002 AC-1: RFC 9745 structured date.
    assert_eq!(
        Retirement::new(DEPRECATED, SUNSET).deprecation_header(),
        "@1796083200"
    );
}

#[test]
fn sunset_is_an_http_date() {
    // Covers REQ-002 AC-1: RFC 8594 HTTP date.
    assert_eq!(
        Retirement::new(DEPRECATED, SUNSET).sunset_header(),
        "Wed, 30 Jun 2027 23:59:59 GMT"
    );
}

#[test]
fn sunset_pads_the_day() {
    // Covers REQ-002 AC-1: a single-digit day keeps two digits.
    assert_eq!(
        Retirement::new(DEPRECATED, 1_924_992_000).sunset_header(),
        "Wed, 01 Jan 2031 00:00:00 GMT"
    );
}

#[test]
#[should_panic(expected = "the sunset must come after the deprecation")]
fn sunset_before_deprecation_panics() {
    Retirement::new(SUNSET, DEPRECATED);
}

#[test]
#[should_panic(expected = "the sunset must come after the deprecation")]
fn equal_times_panic() {
    Retirement::new(SUNSET, SUNSET);
}
