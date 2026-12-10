"""App factory. It mounts every app.api.vN package without a central version list."""

import importlib
import pkgutil
import re
from collections.abc import Awaitable, Callable, Iterator

from fastapi import APIRouter, FastAPI, Request
from fastapi.responses import JSONResponse, Response

from app import api
from app.core.lifecycle import Retirement
from app.core.users import UserNotFound

VERSION_PACKAGE = re.compile(r"v[0-9]+")


def discover_versions() -> Iterator[tuple[str, APIRouter, Retirement | None]]:
    """Yield (name, router, retirement) for each version package, in version order."""
    names = sorted(
        (
            module.name
            for module in pkgutil.iter_modules(api.__path__)
            if module.ispkg and VERSION_PACKAGE.fullmatch(module.name)
        ),
        key=lambda name: int(name[1:]),
    )
    for name in names:
        package = importlib.import_module(f"{api.__name__}.{name}")
        router = getattr(package, "router", None)
        retirement = getattr(package, "RETIREMENT", None)
        if isinstance(router, APIRouter):
            yield name, router, retirement if isinstance(retirement, Retirement) else None


async def user_not_found_handler(_: Request, error: Exception) -> JSONResponse:
    return JSONResponse(
        status_code=404,
        content={"error": {"code": "USER_NOT_FOUND", "message": str(error)}},
    )


def create_app() -> FastAPI:
    # ADR-0030: no /docs, /redoc, or /openapi.json. docs/openapi-spec.yaml holds the contract.
    app = FastAPI(
        title="Users API (FastAPI versions prototype)",
        version="0.3.0",
        docs_url=None,
        redoc_url=None,
        openapi_url=None,
    )
    app.add_exception_handler(UserNotFound, user_not_found_handler)
    retiring: dict[str, dict[str, str]] = {}
    for name, router, retirement in discover_versions():
        app.include_router(router, prefix=f"/api/{name}")
        if retirement is not None:
            retiring[f"/api/{name}/"] = retirement.headers()

    @app.middleware("http")
    async def add_retirement_headers(
        request: Request, call_next: Callable[[Request], Awaitable[Response]]
    ) -> Response:
        """Add the retirement headers to each response of a version that declares RETIREMENT."""
        response = await call_next(request)
        for prefix, headers in retiring.items():
            if request.url.path.startswith(prefix):
                response.headers.update(headers)
        return response

    @app.middleware("http")
    async def add_nosniff(request: Request, call_next: Callable[[Request], Awaitable[Response]]) -> Response:
        """Stop a browser from reading any response as another content type (ADR-0029)."""
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        return response

    return app


app = create_app()
