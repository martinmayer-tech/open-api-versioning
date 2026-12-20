"""REQ-001: the app serves only the users routes, bounds the id, and sends nosniff."""

import asyncio
from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient
from starlette.types import Message, Scope

from app.main import create_app

# The host rule refuses the TestClient default name `testserver`.
BASE_URL = "http://localhost"


@pytest.fixture
def client() -> Iterator[TestClient]:
    with TestClient(create_app(), base_url=BASE_URL) as test_client:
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


RETIREMENT_HEADERS = {"Deprecation": "@1796083200", "Sunset": "Wed, 30 Jun 2027 23:59:59 GMT"}


@pytest.mark.parametrize(
    "host",
    [
        "attacker.example",
        "attacker.example:8000",
        "localhost.attacker.example",
        "127.0.0.1.nip.io",
        "localhost:0",
        "localhost:65536",
        "localhost:08000",
        "localhost:",
        "::1",
        "127.0.0.2",
        "",
    ],
)
def test_req_001_ac_1_foreign_host_answers_400(client: TestClient, host: str) -> None:
    response = client.get("/api/v1/users/1", headers={"Host": host})
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "HOST_NOT_ALLOWED"
    assert response.json()["error"]["message"]
    assert response.headers["X-Content-Type-Options"] == "nosniff"
    for name, value in RETIREMENT_HEADERS.items():
        assert response.headers[name] == value


def test_req_001_ac_1_missing_host_answers_400() -> None:
    scope: Scope = {"type": "http", "method": "GET", "path": "/api/v2/users/1", "headers": []}
    messages: list[Message] = []

    async def receive() -> Message:
        return {"type": "http.request", "body": b"", "more_body": False}

    async def send(message: Message) -> None:
        messages.append(message)

    asyncio.run(create_app()(scope, receive, send))
    assert messages[0]["status"] == 400
    assert (b"x-content-type-options", b"nosniff") in messages[0]["headers"]


@pytest.mark.parametrize(
    "host",
    ["localhost", "localhost:8000", "LocalHost:1", "127.0.0.1", "127.0.0.1:65535", "[::1]", "[::1]:8000"],
)
def test_req_001_ac_2_loopback_host_answers_200(client: TestClient, host: str) -> None:
    response = client.get("/api/v1/users/1", headers={"Host": host})
    assert response.status_code == 200


def test_req_001_ac_3_server_error_carries_headers() -> None:
    app_ = create_app()

    @app_.get("/api/v1/boom")
    def boom() -> None:
        raise RuntimeError("boom")

    response = TestClient(app_, base_url=BASE_URL, raise_server_exceptions=False).get("/api/v1/boom")
    assert response.status_code == 500
    assert response.headers["X-Content-Type-Options"] == "nosniff"
    for name, value in RETIREMENT_HEADERS.items():
        assert response.headers[name] == value


def _call(scope: Scope) -> list[Message]:
    """Run one ASGI call against a fresh app and return the messages it sent."""
    messages: list[Message] = []
    inbound: list[Message] = [{"type": "websocket.connect"}, {"type": "http.request", "body": b"", "more_body": False}]

    async def receive() -> Message:
        return inbound.pop(0) if scope["type"] == "websocket" else inbound[1]

    async def send(message: Message) -> None:
        messages.append(message)

    asyncio.run(create_app()(scope, receive, send))
    return messages


@pytest.mark.parametrize("hosts", [[b"localhost", b"attacker.example"], [b"attacker.example", b"localhost"]])
def test_req_001_ac_1_duplicate_host_answers_400(hosts: list[bytes]) -> None:
    headers = [(b"host", host) for host in hosts]
    scope: Scope = {"type": "http", "method": "GET", "path": "/api/v2/users/1", "headers": headers}
    assert _call(scope)[0]["status"] == 400


def test_req_001_ac_1_foreign_host_websocket_is_closed() -> None:
    scope: Scope = {"type": "websocket", "path": "/api/v2/users/1", "headers": [(b"host", b"attacker.example")]}
    assert _call(scope) == [{"type": "websocket.close", "code": 1008}]
