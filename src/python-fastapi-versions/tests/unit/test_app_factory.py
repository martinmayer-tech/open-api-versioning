"""REQ-003: discovery by package convention. REQ-004: the version comes from pyproject.toml or metadata."""

import tomllib
from importlib import metadata
from pathlib import Path

import pytest

from app.main import create_app, discover_versions, package_version


def test_req_003_discovers_only_version_packages() -> None:
    names = [name for name, _, _ in discover_versions()]

    assert names == sorted(names, key=lambda name: int(name[1:]))
    assert all(name.startswith("v") and name[1:].isdigit() for name in names)


def test_req_003_app_mounts_routes_under_api_prefix() -> None:
    app_ = create_app()
    paths = app_.openapi()["paths"].keys()

    for name, _, _ in discover_versions():
        assert any(path.startswith(f"/api/{name}/") for path in paths)


PYPROJECT = Path(__file__).resolve().parents[2] / "pyproject.toml"


def test_req_004_app_version_matches_pyproject() -> None:
    assert create_app().version == tomllib.loads(PYPROJECT.read_text())["project"]["version"]


def test_req_004_installed_app_reads_package_metadata(monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> None:
    monkeypatch.setattr("app.main.PYPROJECT", tmp_path / "absent.toml")
    monkeypatch.setattr("app.main.metadata.version", lambda name: "9.8.7")
    assert package_version() == "9.8.7"


def test_req_004_missing_metadata_falls_back(monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> None:
    def missing(name: str) -> str:
        raise metadata.PackageNotFoundError(name)

    monkeypatch.setattr("app.main.PYPROJECT", tmp_path / "absent.toml")
    monkeypatch.setattr("app.main.metadata.version", missing)
    assert package_version() == "0.0.0+unknown"
