"""Loopback-only launcher behind `python -m app` (ADR-0030).

ADR-0004 keeps the prototype local with no auth, so the launcher refuses any address that is not loopback.
"""

import ipaddress
import sys
from collections.abc import Mapping

import uvicorn

DEFAULT_HOST = "127.0.0.1"
DEFAULT_PORT = 8000


def is_loopback(host: str) -> bool:
    """Return True for `localhost` or an address in 127.0.0.0/8 or ::1."""
    if host.lower() == "localhost":
        return True
    try:
        return ipaddress.ip_address(host.removeprefix("[").removesuffix("]")).is_loopback
    except ValueError:
        return False


def main(env: Mapping[str, str]) -> int:
    """Start uvicorn on HOST and PORT without reload. Return 2 before any bind on a bad value."""
    host = env.get("HOST", DEFAULT_HOST)
    if not is_loopback(host):
        print(f"HOST {host!r} is not a loopback address. ADR-0004 keeps this app local.", file=sys.stderr)
        return 2
    try:
        port = int(env.get("PORT", str(DEFAULT_PORT)))
    except ValueError:
        port = 0
    if not 1 <= port <= 65535:
        print(f"PORT {env.get('PORT')!r} is not a port number from 1 to 65535.", file=sys.stderr)
        return 2
    uvicorn.run("app.main:app", host=host.removeprefix("[").removesuffix("]"), port=port, reload=False)
    return 0
