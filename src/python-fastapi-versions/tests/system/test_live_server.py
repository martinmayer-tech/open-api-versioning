"""System tests: the real app served by uvicorn and called over HTTP."""

import socket
import statistics
import subprocess
import sys
import time
from collections.abc import Iterator
from pathlib import Path

import httpx2
import pytest

COMPONENT_DIR = Path(__file__).resolve().parents[2]
STARTUP_TIMEOUT = 10.0


def _free_port() -> int:
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]


@pytest.fixture(scope="module")
def base_url() -> Iterator[str]:
    port = _free_port()
    url = f"http://127.0.0.1:{port}"
    process = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "app.main:app", "--host", "127.0.0.1", "--port", str(port)],
        cwd=COMPONENT_DIR,
    )
    try:
        deadline = time.monotonic() + STARTUP_TIMEOUT
        while True:
            try:
                if httpx2.get(f"{url}/api/v1/users/1", timeout=1.0).status_code == 200:
                    break
            except httpx2.TransportError:
                pass
            if process.poll() is not None or time.monotonic() > deadline:
                pytest.fail("uvicorn did not become ready")
            time.sleep(0.1)
        yield url
    finally:
        process.terminate()
        try:
            process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait()


def test_req_001_live_v1_known_user(base_url: str) -> None:
    response = httpx2.get(f"{base_url}/api/v1/users/1")
    assert response.status_code == 200
    assert response.json() == {"id": 1, "name": "Ada Lovelace"}


def test_req_002_live_v2_known_user(base_url: str) -> None:
    response = httpx2.get(f"{base_url}/api/v2/users/1")
    assert response.status_code == 200
    assert response.json() == {"id": 1, "givenName": "Ada", "familyName": "Lovelace"}


@pytest.mark.parametrize("version", ["v1", "v2"])
def test_req_001_req_002_live_unknown_user(base_url: str, version: str) -> None:
    response = httpx2.get(f"{base_url}/api/{version}/users/999")
    assert response.status_code == 404
    assert response.json()["error"]["code"] == "USER_NOT_FOUND"


def test_req_003_live_docs_routes_answer_404(base_url: str) -> None:
    # 0000024 REQ-001 AC-1 over real HTTP. test_app_factory reads the schema in process.
    for path in ("/docs", "/redoc", "/openapi.json"):
        assert httpx2.get(f"{base_url}{path}").status_code == 404


def test_req_001_live_out_of_range_id_and_nosniff(base_url: str) -> None:
    # 0000024 REQ-001 AC-2 and AC-3 over real HTTP
    response = httpx2.get(f"{base_url}/api/v1/users/0")
    assert response.status_code == 422
    assert response.headers["X-Content-Type-Options"] == "nosniff"


def test_req_003_live_unknown_version_returns_404(base_url: str) -> None:
    assert httpx2.get(f"{base_url}/api/v9/users/1").status_code == 404


def test_nfr_001_live_p95_latency_under_50ms(base_url: str) -> None:
    durations: list[float] = []
    with httpx2.Client() as client:
        for i in range(100):
            version = "v1" if i % 2 == 0 else "v2"
            start = time.perf_counter()
            response = client.get(f"{base_url}/api/{version}/users/1")
            durations.append(time.perf_counter() - start)
            assert response.status_code == 200
    assert statistics.quantiles(durations, n=20)[18] < 0.050


def test_req_001_live_v1_carries_retirement_headers(base_url: str) -> None:
    # Covers REQ-001 AC-1 over real HTTP
    response = httpx2.get(f"{base_url}/api/v1/users/1")
    assert response.headers["Deprecation"] == "@1796083200"
    assert response.headers["Sunset"] == "Wed, 30 Jun 2027 23:59:59 GMT"
    assert "Deprecation" not in httpx2.get(f"{base_url}/api/v2/users/1").headers
