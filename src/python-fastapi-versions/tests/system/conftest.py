"""Shared helpers for the system tests."""

import socket
from collections.abc import Callable

import pytest


def _free_port() -> int:
    """Ask the OS for a loopback port that no process holds right now."""
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return int(sock.getsockname()[1])


@pytest.fixture(scope="session")
def free_port() -> Callable[[], int]:
    """Return a function that yields a fresh free loopback port on each call."""
    return _free_port
