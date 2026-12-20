"""App factory. It mounts every app.api.vN package without a central version list."""

import importlib
import pkgutil
import re
import tomllib
from collections.abc import Iterator, Mapping
from importlib import metadata
from pathlib import Path
from typing import Any

from fastapi import APIRouter, FastAPI, Request
from fastapi.responses import JSONResponse
from starlette.types import ASGIApp

from app import api
from app.core.lifecycle import Retirement
from app.core.users import UserNotFound
from app.security import SecurityLayer

VERSION_PACKAGE = re.compile(r"v[1-9][0-9]*")
DISTRIBUTION = "python-fastapi-versions"
PYPROJECT = Path(__file__).resolve().parents[1] / "pyproject.toml"


def package_version() -> str:
    """Return the version from pyproject.toml in a source checkout, else the package metadata.

    A marked placeholder covers an install with no metadata. pyproject.toml stays the one source either way.
    """
    if PYPROJECT.is_file():
        return str(tomllib.loads(PYPROJECT.read_text())["project"]["version"])
    try:
        return metadata.version(DISTRIBUTION)
    except metadata.PackageNotFoundError:
        return "0.0.0+unknown"


class VersionPackageError(Exception):
    """A module under app.api is not a valid version package. Start-up stops and names it."""


def _load_version(name: str, is_package: bool) -> tuple[APIRouter, Retirement | None]:
    """Import one version package and check its router and RETIREMENT."""
    module_name = f"{api.__name__}.{name}"
    if not (is_package and VERSION_PACKAGE.fullmatch(name)):
        raise VersionPackageError(
            f"{module_name} is not a version package. A version package is a package named v, then 1 to 9, "
            "then any digits. A shared helper belongs in app.core."
        )
    package = importlib.import_module(module_name)
    router = getattr(package, "router", None)
    if not isinstance(router, APIRouter):
        raise VersionPackageError(f"{module_name} has no APIRouter named router.")
    retirement = getattr(package, "RETIREMENT", None)
    if hasattr(package, "RETIREMENT") and not isinstance(retirement, Retirement):
        raise VersionPackageError(f"{module_name} declares a RETIREMENT that is not a Retirement.")
    return router, retirement


def discover_versions() -> Iterator[tuple[str, APIRouter, Retirement | None]]:
    """Yield (name, router, retirement) for each version package, in version order.

    Raise VersionPackageError for any other module under app.api, so no version vanishes without a word.
    """
    for root in api.__path__:
        for folder in Path(root).iterdir():
            if folder.is_dir() and folder.name != "__pycache__" and not (folder / "__init__.py").is_file():
                raise VersionPackageError(f"{api.__name__}.{folder.name} is a folder that has no __init__.py.")
    loaded = [(module.name, *_load_version(module.name, module.ispkg)) for module in pkgutil.iter_modules(api.__path__)]
    yield from sorted(loaded, key=lambda version: int(version[0][1:]))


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
        version=package_version(),
        docs_url=None,
        redoc_url=None,
        openapi_url=None,
    )
    app.add_exception_handler(UserNotFound, user_not_found_handler)
    for name, router, _ in versions:
        app.include_router(router, prefix=f"/api/{name}")
    return app


app = create_app()
