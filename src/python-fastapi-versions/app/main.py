"""App factory. It mounts every app.api.vN package without a central version list."""

import importlib
import pkgutil
import re
from collections.abc import Iterator, Mapping
from typing import Any

from fastapi import APIRouter, FastAPI, Request
from fastapi.responses import JSONResponse
from starlette.types import ASGIApp

from app import api
from app.core.lifecycle import Retirement
from app.core.users import UserNotFound
from app.security import SecurityLayer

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


class VersionedFastAPI(FastAPI):
    """A FastAPI app whose middleware stack sits inside the SecurityLayer."""

    def __init__(self, *, retiring: Mapping[str, Mapping[str, str]], **settings: Any) -> None:
        super().__init__(**settings)
        self.retiring = retiring

    def build_middleware_stack(self) -> ASGIApp:
        return SecurityLayer(super().build_middleware_stack(), self.retiring)


def create_app() -> FastAPI:
    versions = list(discover_versions())
    retiring = {f"/api/{name}/": retirement.headers() for name, _, retirement in versions if retirement is not None}
    # ADR-0030: no /docs, /redoc, or /openapi.json. docs/openapi-spec.yaml holds the contract.
    app = VersionedFastAPI(
        retiring=retiring,
        title="Users API (FastAPI versions prototype)",
        version="0.3.0",
        docs_url=None,
        redoc_url=None,
        openapi_url=None,
    )
    app.add_exception_handler(UserNotFound, user_not_found_handler)
    for name, router, _ in versions:
        app.include_router(router, prefix=f"/api/{name}")
    return app


app = create_app()
