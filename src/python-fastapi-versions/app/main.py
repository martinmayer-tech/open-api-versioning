"""App factory. It mounts every app.api.vN package without a central version list."""

import importlib
import pkgutil
import re
from collections.abc import Iterator

from fastapi import APIRouter, FastAPI, Request
from fastapi.responses import JSONResponse

from app import api
from app.core.users import UserNotFound

VERSION_PACKAGE = re.compile(r"^v[0-9]+$")


def discover_versions() -> Iterator[tuple[str, APIRouter]]:
    """Yield (name, router) for each version package, in version order."""
    names = sorted(
        (
            module.name
            for module in pkgutil.iter_modules(api.__path__)
            if module.ispkg and VERSION_PACKAGE.match(module.name)
        ),
        key=lambda name: int(name[1:]),
    )
    for name in names:
        router = getattr(importlib.import_module(f"{api.__name__}.{name}"), "router", None)
        if isinstance(router, APIRouter):
            yield name, router


async def user_not_found_handler(_: Request, error: UserNotFound) -> JSONResponse:
    return JSONResponse(
        status_code=404,
        content={"error": {"code": "USER_NOT_FOUND", "message": str(error)}},
    )


def create_app() -> FastAPI:
    app = FastAPI(title="Users API (FastAPI versions prototype)", version="0.1.0")
    app.add_exception_handler(UserNotFound, user_not_found_handler)
    for name, router in discover_versions():
        app.include_router(router, prefix=f"/api/{name}")
    return app


app = create_app()
