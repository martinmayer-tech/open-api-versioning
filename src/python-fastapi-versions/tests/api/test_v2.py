"""REQ-002: v2 users endpoint."""

from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient

from app.core.users import InMemoryUserRepository, User, UserService
from app.deps import get_user_service
from app.main import create_app

# The host rule refuses the TestClient default name `testserver`.
BASE_URL = "http://localhost"


@pytest.fixture
def client() -> Iterator[TestClient]:
    app = create_app()
    yield TestClient(app, base_url=BASE_URL)
    app.dependency_overrides.clear()


def test_req_002_known_user_has_v2_shape(client: TestClient) -> None:
    response = client.get("/api/v2/users/1")
    assert response.status_code == 200
    assert response.json() == {"id": 1, "givenName": "Ada", "familyName": "Lovelace"}


def test_req_002_unknown_user_returns_error_body(client: TestClient) -> None:
    response = client.get("/api/v2/users/999")
    assert response.status_code == 404
    error = response.json()["error"]
    assert error["code"] == "USER_NOT_FOUND"
    assert error["message"]


def test_req_002_non_integer_id_is_rejected(client: TestClient) -> None:
    assert client.get("/api/v2/users/abc").status_code == 422


def test_req_002_reads_through_overridden_service() -> None:
    app = create_app()
    repository = InMemoryUserRepository({5: User(5, "Grace", "Hopper")})
    app.dependency_overrides[get_user_service] = lambda: UserService(repository)
    response = TestClient(app, base_url=BASE_URL).get("/api/v2/users/5")
    assert response.status_code == 200
    assert response.json() == {"id": 5, "givenName": "Grace", "familyName": "Hopper"}
