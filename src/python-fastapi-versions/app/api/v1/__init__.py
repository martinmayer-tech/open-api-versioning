"""Version 1 of the users API. It is retiring: see RETIREMENT."""

from datetime import UTC, datetime

from app.api.v1.users import router
from app.core.lifecycle import Retirement

# ADR-0021: deprecated on 2026-12-01, retires at the end of 2027-06-30.
RETIREMENT = Retirement(
    deprecated_at=datetime(2026, 12, 1, tzinfo=UTC),
    sunset_at=datetime(2027, 6, 30, 23, 59, 59, tzinfo=UTC),
)

__all__ = ["RETIREMENT", "router"]
