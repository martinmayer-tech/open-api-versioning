"""Version discovery, its loud failures (REQ-002), and the shared UserService."""

import sys
from collections.abc import Iterator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

import app.api
from app.core.users import InMemoryUserRepository, User, UserService
from app.deps import get_user_service
from app.main import VersionPackageError, create_app

# The host rule refuses the TestClient default name `testserver`.
BASE_URL = "http://localhost"

API_DIR = Path(app.api.__file__).parent

ROUTER_SOURCE = """from fastapi import APIRouter

router = APIRouter()


@router.get("/ping")
def ping() -> dict[str, int]:
    return {"version": 3}
"""


@pytest.fixture
def extra_api_path(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Iterator[Path]:
    """Prepend tmp_path to app.api.__path__ and clean up imported test packages."""
    monkeypatch.setattr(app.api, "__path__", [str(tmp_path), *app.api.__path__])
    loaded = set(sys.modules)
    yield tmp_path
    for name in set(sys.modules) - loaded:
        if name.startswith("app.api."):
            del sys.modules[name]


def _write_package(root: Path, name: str, source: str = ROUTER_SOURCE) -> None:
    package = root / name
    package.mkdir()
    (package / "__init__.py").write_text(source)


def test_req_003_new_version_package_mounts_itself(extra_api_path: Path) -> None:
    _write_package(extra_api_path, "v3")
    response = TestClient(create_app(), base_url=BASE_URL).get("/api/v3/ping")
    assert response.status_code == 200
    assert response.json() == {"version": 3}


@pytest.mark.parametrize("name", ["V3", "v3_beta", "v0", "v01", "beta", "v2x"])
def test_req_002_ac_1_misnamed_package_stops_start_up(extra_api_path: Path, name: str) -> None:
    _write_package(extra_api_path, name)
    with pytest.raises(VersionPackageError, match=f"app\\.api\\.{name}\\b"):
        create_app()


def test_req_002_ac_1_plain_module_stops_start_up(extra_api_path: Path) -> None:
    (extra_api_path / "helpers.py").write_text("")
    with pytest.raises(VersionPackageError, match=r"app\.api\.helpers\b"):
        create_app()


@pytest.mark.parametrize(
    ("source", "attribute"),
    [
        ("", "router"),
        ("router = object()\n", "router"),
        (ROUTER_SOURCE + "RETIREMENT = None\n", "RETIREMENT"),
        (ROUTER_SOURCE + "RETIREMENT = '2030-01-01'\n", "RETIREMENT"),
    ],
)
def test_req_002_ac_2_broken_package_stops_start_up(extra_api_path: Path, source: str, attribute: str) -> None:
    _write_package(extra_api_path, "v3", source)
    with pytest.raises(VersionPackageError, match=rf"app\.api\.v3\b.*\b{attribute}\b"):
        create_app()


def test_req_003_unknown_version_returns_404() -> None:
    assert TestClient(create_app(), base_url=BASE_URL).get("/api/v9/users/1").status_code == 404


def test_req_003_one_override_replaces_service_for_all_versions() -> None:
    app_ = create_app()
    service = UserService(InMemoryUserRepository({5: User(5, "Grace", "Hopper")}))
    app_.dependency_overrides[get_user_service] = lambda: service
    client = TestClient(app_, base_url=BASE_URL)
    assert client.get("/api/v1/users/5").json() == {"id": 5, "name": "Grace Hopper"}
    assert client.get("/api/v2/users/5").json() == {
        "id": 5,
        "givenName": "Grace",
        "familyName": "Hopper",
    }


@pytest.mark.parametrize(("version", "other"), [("v1", "v2"), ("v2", "v1")])
def test_req_003_versions_do_not_import_each_other(version: str, other: str) -> None:
    sources = list((API_DIR / version).rglob("*.py"))
    assert sources
    for path in sources:
        assert f"app.api.{other}" not in path.read_text(), path
