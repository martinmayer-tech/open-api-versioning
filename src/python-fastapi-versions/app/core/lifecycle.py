"""Version retirement: the dates a version package declares, and the headers they become."""

from dataclasses import dataclass
from datetime import UTC, datetime
from email.utils import format_datetime


@dataclass(frozen=True)
class Retirement:
    """A retiring version's deprecation and sunset times, both time-zone aware."""

    deprecated_at: datetime
    sunset_at: datetime

    def __post_init__(self) -> None:
        if self.deprecated_at.tzinfo is None or self.sunset_at.tzinfo is None:
            raise ValueError("Retirement times need a time zone.")
        if self.sunset_at <= self.deprecated_at:
            raise ValueError("The sunset time must come after the deprecation time.")

    def headers(self) -> dict[str, str]:
        """Return `Deprecation` (RFC 9745) and `Sunset` (RFC 8594) header values."""
        return {
            "Deprecation": f"@{int(self.deprecated_at.timestamp())}",
            "Sunset": format_datetime(self.sunset_at.astimezone(UTC), usegmt=True),
        }

