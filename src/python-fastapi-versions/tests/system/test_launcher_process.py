"""REQ-002 system tests: python -m app as a real process."""

import os
import socket
import subprocess
import sys
import time
from pathlib import Path

import httpx2
import pytest

COMPONENT_DIR = Path(__file__).resolve().parents[2]


def _free_port() -> int:
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]


def _env(**values: str) -> dict[str, str]:
    env = {key: value for key, value in os.environ.items() if key not in ("HOST", "PORT")}
    env.update(values)
    return env


def test_req_002_ac_1_launcher_serves_on_loopback() -> None:
    port = _free_port()
    process = subprocess.Popen([sys.executable, "-m", "app"], cwd=COMPONENT_DIR, env=_env(PORT=str(port)))
    try:
        deadline = time.monotonic() + 10.0
        while True:
            try:
                response = httpx2.get(f"http://127.0.0.1:{port}/api/v1/users/1", timeout=1.0)
                break
            except httpx2.TransportError:
                if process.poll() is not None or time.monotonic() > deadline:
                    pytest.fail("python -m app did not become ready")
                time.sleep(0.1)
        assert response.status_code == 200
        assert response.json() == {"id": 1, "name": "Ada Lovelace"}
    finally:
        process.terminate()
        process.wait(timeout=5)


def test_req_002_ac_2_launcher_refuses_a_non_loopback_host() -> None:
    result = subprocess.run(
        [sys.executable, "-m", "app"],
        cwd=COMPONENT_DIR,
        env=_env(HOST="0.0.0.0", PORT=str(_free_port())),
        capture_output=True,
        text=True,
        timeout=10,
    )
    assert result.returncode == 2
    assert "0.0.0.0" in result.stderr
