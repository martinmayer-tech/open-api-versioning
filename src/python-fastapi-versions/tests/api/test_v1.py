"""REQ-001: v1 users endpoint."""

from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient

from app.core.users import InMemoryUserRepository, User, UserService
from app.deps import get_user_service
from app.main import create_app


@pytest.fixture
def client() -> Iterator[TestClient]:
    app = create_app()
    with TestClient(app) as test_client:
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
    client.app.dependency_overrides[get_user_service] = lambda: service
    response = client.get("/api/v1/users/5")
    assert response.status_code == 200
    assert response.json() == {"id": 5, "name": "Grace Hopper"}
