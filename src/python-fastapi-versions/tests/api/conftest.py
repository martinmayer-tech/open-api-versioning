"""Shared fixtures for the API tests."""

import sys
from collections.abc import Iterator
from pathlib import Path

import pytest

import app.api


@pytest.fixture
def extra_api_path(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Iterator[Path]:
    """Prepend tmp_path to app.api.__path__ and clean up imported test packages."""
    monkeypatch.setattr(app.api, "__path__", [str(tmp_path), *app.api.__path__])
    loaded = set(sys.modules)
    yield tmp_path
    for name in set(sys.modules) - loaded:
        if name.startswith("app.api."):
            del sys.modules[name]
