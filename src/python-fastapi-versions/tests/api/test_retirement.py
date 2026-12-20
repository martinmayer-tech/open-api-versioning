"""REQ-002 AC-2 and AC-3: a version package declares RETIREMENT, and only its responses carry the headers."""

import sys
from collections.abc import Iterator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

import app.api
from app.main import create_app

# The host rule refuses the TestClient default name `testserver`.
BASE_URL = "http://localhost"

PACKAGE_SOURCE = """from datetime import UTC, datetime

from fastapi import APIRouter

from app.core.lifecycle import Retirement

router = APIRouter()
RETIREMENT = Retirement(
    deprecated_at=datetime(2030, 1, 1, tzinfo=UTC),
    sunset_at=datetime(2031, 1, 1, tzinfo=UTC),
)


@router.get("/ping")
def ping() -> dict[str, int]:
    return {"version": 3}
"""


@pytest.fixture
def extra_api_path(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Iterator[Path]:
    """Prepend tmp_path to app.api.__path__ and clean up the imported test package."""
    monkeypatch.setattr(app.api, "__path__", [str(tmp_path), *app.api.__path__])
    yield tmp_path
    sys.modules.pop("app.api.v3", None)


def test_req_002_declared_version_gets_its_headers(extra_api_path: Path) -> None:
    package = extra_api_path / "v3"
    package.mkdir()
    (package / "__init__.py").write_text(PACKAGE_SOURCE)
    response = TestClient(create_app(), base_url=BASE_URL).get("/api/v3/ping")
    assert response.status_code == 200
    assert response.headers["Deprecation"] == "@1893456000"
    assert response.headers["Sunset"] == "Wed, 01 Jan 2031 00:00:00 GMT"


@pytest.mark.parametrize("path", ["/api/v10/users/1", "/api/v1x/users/1", "/api/v1"])
def test_req_002_prefix_match_ends_at_the_version(path: str) -> None:
    response = TestClient(create_app(), base_url=BASE_URL).get(path)
    assert "Deprecation" not in response.headers
    assert "Sunset" not in response.headers
