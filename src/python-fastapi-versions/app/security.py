"""The outermost ASGI layer: the loopback host rule and the headers every response carries.

It wraps Starlette's ServerErrorMiddleware, so a 500 and a host refusal carry the headers too (ADR-0040).
"""

import re
from collections.abc import Mapping

from starlette.datastructures import Headers, MutableHeaders
from starlette.responses import JSONResponse
from starlette.types import ASGIApp, Message, Receive, Scope, Send

# A loopback name in any case, with no port or a port from 1 to 65535 (ADR-0038).
ALLOWED_HOST = re.compile(r"(?:localhost|127\.0\.0\.1|\[::1\])(?::(?P<port>[1-9][0-9]{0,4}))?", re.IGNORECASE)


def is_allowed_host(host: str | None) -> bool:
    """Return True for a loopback `Host` value that a DNS rebinding page cannot send."""
    match = ALLOWED_HOST.fullmatch(host or "")
    if match is None:
        return False
    port = match.group("port")
    return port is None or int(port) <= 65535


def _single_allowed_host(scope: Scope) -> bool:
    """Return True when the request carries exactly one `Host` header and it is a loopback name."""
    hosts = Headers(scope=scope).getlist("host")
    return len(hosts) == 1 and is_allowed_host(hosts[0])


class SecurityLayer:
    """Refuse a foreign host and add `nosniff` and any retirement headers to each response."""

    def __init__(self, app: ASGIApp, retiring: Mapping[str, Mapping[str, str]]) -> None:
        self.app = app
        self.retiring = retiring

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] == "websocket" and not _single_allowed_host(scope):
            # Closing before accept makes the server answer the handshake with 403.
            await send({"type": "websocket.close", "code": 1008})
            return
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return
        extra = {"X-Content-Type-Options": "nosniff"}
        for prefix, headers in self.retiring.items():
            if scope["path"].startswith(prefix):
                extra.update(headers)

        async def send_with_headers(message: Message) -> None:
            if message["type"] == "http.response.start":
                MutableHeaders(scope=message).update(extra)
            await send(message)

        if _single_allowed_host(scope):
            await self.app(scope, receive, send_with_headers)
            return
        refusal = JSONResponse(
            status_code=400,
            content={"error": {"code": "HOST_NOT_ALLOWED", "message": "The Host header is not a loopback name."}},
        )
        await refusal(scope, receive, send_with_headers)
