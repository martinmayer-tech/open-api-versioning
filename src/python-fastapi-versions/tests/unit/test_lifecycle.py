"""REQ-002 AC-1: the Retirement header formats."""

from datetime import UTC, datetime, timedelta, timezone

import pytest

from app.core.lifecycle import Retirement


def test_req_002_headers_use_rfc_9745_and_rfc_8594_formats() -> None:
    retirement = Retirement(
        deprecated_at=datetime(2026, 12, 1, tzinfo=UTC),
        sunset_at=datetime(2027, 6, 30, 23, 59, 59, tzinfo=UTC),
    )
    assert retirement.headers() == {
        "Deprecation": "@1796083200",
        "Sunset": "Wed, 30 Jun 2027 23:59:59 GMT",
    }


def test_req_002_headers_convert_other_zones_to_utc() -> None:
    plus_two = timezone(timedelta(hours=2))
    retirement = Retirement(
        deprecated_at=datetime(2026, 12, 1, 2, 0, tzinfo=plus_two),
        sunset_at=datetime(2027, 7, 1, 1, 59, 59, tzinfo=plus_two),
    )
    assert retirement.headers() == {
        "Deprecation": "@1796083200",
        "Sunset": "Wed, 30 Jun 2027 23:59:59 GMT",
    }


def test_req_002_naive_times_are_rejected() -> None:
    with pytest.raises(ValueError, match="time zone"):
        Retirement(deprecated_at=datetime(2026, 12, 1), sunset_at=datetime(2027, 6, 30, tzinfo=UTC))


def test_req_002_sunset_before_deprecation_is_rejected() -> None:
    with pytest.raises(ValueError, match="after"):
        Retirement(
            deprecated_at=datetime(2027, 6, 30, tzinfo=UTC),
            sunset_at=datetime(2026, 12, 1, tzinfo=UTC),
        )
