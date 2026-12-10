"""REQ-001: the app serves only the users routes, bounds the id, and sends nosniff."""

from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient

from app.main import create_app


@pytest.fixture
def client() -> Iterator[TestClient]:
    with TestClient(create_app()) as test_client:
        yield test_client


@pytest.mark.parametrize("path", ["/docs", "/redoc", "/openapi.json", "/docs/oauth2-redirect"])
def test_req_001_ac_1_docs_routes_answer_404(client: TestClient, path: str) -> None:
    assert client.get(path).status_code == 404


@pytest.mark.parametrize("version", ["v1", "v2"])
@pytest.mark.parametrize("user_id", ["0", "-1", "2147483648", "99999999999999999999"])
def test_req_001_ac_2_out_of_range_id_returns_422(client: TestClient, version: str, user_id: str) -> None:
    assert client.get(f"/api/{version}/users/{user_id}").status_code == 422


@pytest.mark.parametrize("version", ["v1", "v2"])
def test_req_001_ac_2_upper_bound_id_is_in_range(client: TestClient, version: str) -> None:
    response = client.get(f"/api/{version}/users/2147483647")
    assert response.status_code == 404
    assert response.json()["error"]["code"] == "USER_NOT_FOUND"


@pytest.mark.parametrize(
    ("path", "status"),
    [
        ("/api/v1/users/1", 200),
        ("/api/v2/users/1", 200),
        ("/api/v1/users/999", 404),
        ("/api/v2/users/abc", 422),
        ("/api/v9/users/1", 404),
        ("/docs", 404),
    ],
)
def test_req_001_ac_3_every_response_carries_nosniff(client: TestClient, path: str, status: int) -> None:
    response = client.get(path)
    assert response.status_code == status
    assert response.headers["X-Content-Type-Options"] == "nosniff"


def test_req_001_schema_still_builds_in_process() -> None:
    paths = create_app().openapi()["paths"]
    assert set(paths) == {"/api/v1/users/{id}", "/api/v2/users/{id}"}
    parameter = paths["/api/v1/users/{id}"]["get"]["parameters"][0]["schema"]
    assert parameter["minimum"] == 1
    assert parameter["maximum"] == 2147483647
