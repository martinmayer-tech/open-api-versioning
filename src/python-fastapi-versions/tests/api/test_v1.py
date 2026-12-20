"""REQ-001: v1 users endpoint."""

from collections.abc import Iterator

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.core.users import InMemoryUserRepository, User, UserService
from app.deps import get_user_service
from app.main import create_app

# The host rule refuses the TestClient default name `testserver`.
BASE_URL = "http://localhost"


@pytest.fixture
def client() -> Iterator[TestClient]:
    app = create_app()
    with TestClient(app, base_url=BASE_URL) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def test_req_001_known_user_returns_v1_shape(client: TestClient) -> None:
    response = client.get("/api/v1/users/1")
    assert response.status_code == 200
    assert response.json() == {"id": 1, "name": "Ada Lovelace"}


def test_req_001_unknown_user_returns_error_body(client: TestClient) -> None:
    response = client.get("/api/v1/users/999")
    assert response.status_code == 404
    error = response.json()["error"]
    assert error["code"] == "USER_NOT_FOUND"
    assert error["message"]


def test_req_001_non_integer_id_is_rejected(client: TestClient) -> None:
    assert client.get("/api/v1/users/abc").status_code == 422


def test_req_001_reads_through_user_service_dependency(client: TestClient) -> None:
    service = UserService(InMemoryUserRepository({5: User(5, "Grace", "Hopper")}))
    assert isinstance(client.app, FastAPI)
    client.app.dependency_overrides[get_user_service] = lambda: service
    response = client.get("/api/v1/users/5")
    assert response.status_code == 200
    assert response.json() == {"id": 5, "name": "Grace Hopper"}


RETIREMENT_HEADERS = {"Deprecation": "@1796083200", "Sunset": "Wed, 30 Jun 2027 23:59:59 GMT"}


def test_req_001_known_user_carries_retirement_headers(client: TestClient) -> None:
    # Covers REQ-001 AC-1
    response = client.get("/api/v1/users/1")
    assert response.status_code == 200
    assert response.json() == {"id": 1, "name": "Ada Lovelace"}
    for name, value in RETIREMENT_HEADERS.items():
        assert response.headers[name] == value


@pytest.mark.parametrize(("path", "status"), [("/api/v1/users/999", 404), ("/api/v1/users/abc", 422)])
def test_req_001_error_responses_carry_retirement_headers(client: TestClient, path: str, status: int) -> None:
    # Covers REQ-001 AC-2
    response = client.get(path)
    assert response.status_code == status
    for name, value in RETIREMENT_HEADERS.items():
        assert response.headers[name] == value


@pytest.mark.parametrize("path", ["/api/v2/users/1", "/api/v9/users/1"])
def test_req_001_other_versions_carry_no_retirement_header(client: TestClient, path: str) -> None:
    # Covers REQ-001 AC-3
    response = client.get(path)
    assert "Deprecation" not in response.headers
    assert "Sunset" not in response.headers
