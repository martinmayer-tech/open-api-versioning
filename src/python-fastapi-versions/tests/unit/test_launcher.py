"""REQ-002: the launcher binds only to a loopback address."""

import pytest

from app import launcher


@pytest.mark.parametrize("host", ["localhost", "LOCALHOST", "127.0.0.1", "127.0.0.2", "::1", "[::1]"])
def test_req_002_ac_3_loopback_hosts_accepted(host: str) -> None:
    assert launcher.is_loopback(host)


@pytest.mark.parametrize("host", ["0.0.0.0", "::", "192.168.1.10", "example.com", "", "localhost.example.com"])
def test_req_002_ac_3_other_hosts_refused(host: str) -> None:
    assert not launcher.is_loopback(host)


def test_req_002_ac_2_non_loopback_host_exits_2_before_bind(
    monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]
) -> None:
    started: list[object] = []
    monkeypatch.setattr("app.launcher.uvicorn.run", lambda *args, **kwargs: started.append(args))
    assert launcher.main({"HOST": "0.0.0.0"}) == 2
    assert started == []
    assert "0.0.0.0" in capsys.readouterr().err


def test_req_002_ac_1_defaults_start_on_loopback_without_reload(monkeypatch: pytest.MonkeyPatch) -> None:
    calls: list[tuple[tuple[object, ...], dict[str, object]]] = []
    monkeypatch.setattr("app.launcher.uvicorn.run", lambda *args, **kwargs: calls.append((args, kwargs)))
    assert launcher.main({}) == 0
    assert calls == [(("app.main:app",), {"host": "127.0.0.1", "port": 8000, "reload": False})]


def test_req_002_port_comes_from_the_environment(monkeypatch: pytest.MonkeyPatch) -> None:
    calls: list[dict[str, object]] = []
    monkeypatch.setattr("app.launcher.uvicorn.run", lambda *args, **kwargs: calls.append(kwargs))
    assert launcher.main({"HOST": "::1", "PORT": "9001"}) == 0
    assert calls[0]["host"] == "::1"
    assert calls[0]["port"] == 9001


@pytest.mark.parametrize("port", ["abc", "0", "65536"])
def test_req_002_invalid_port_exits_2(port: str, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr("app.launcher.uvicorn.run", lambda *args, **kwargs: None)
    assert launcher.main({"PORT": port}) == 2
