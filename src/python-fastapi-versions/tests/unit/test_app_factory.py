"""REQ-003: version discovery by package convention. REQ-004: the app version comes from the package metadata."""

from importlib import metadata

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


def test_req_004_app_version_matches_package_metadata() -> None:
    assert create_app().version == metadata.version("python-fastapi-versions")


def test_req_004_missing_metadata_falls_back(monkeypatch: pytest.MonkeyPatch) -> None:
    def missing(name: str) -> str:
        raise metadata.PackageNotFoundError(name)

    monkeypatch.setattr("app.main.metadata.version", missing)
    assert package_version() == "0.0.0+unknown"
