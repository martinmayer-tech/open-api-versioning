"""REQ-003: version discovery by package convention."""

from app.main import create_app, discover_versions


def test_req_003_discovers_only_version_packages():
    names = [name for name, _ in discover_versions()]

    assert names == sorted(names, key=lambda name: int(name[1:]))
    assert all(name.startswith("v") and name[1:].isdigit() for name in names)


def test_req_003_app_mounts_routes_under_api_prefix():
    app = create_app()
    paths = {route.path for route in app.routes}

    for name, _ in discover_versions():
        assert any(path.startswith(f"/api/{name}/") for path in paths)
