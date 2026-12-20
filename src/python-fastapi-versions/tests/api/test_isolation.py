"""REQ-003: a fresh process imports one version package and no other version module loads."""

import json
import pkgutil
import subprocess
import sys
from pathlib import Path

import pytest

import app.api

COMPONENT_DIR = Path(__file__).resolve().parents[2]

# Runs in a fresh process: import the target, then list every other version module it loaded.
PROBE = r"""
import importlib, json, re, sys
import app.api
target, extra_paths = sys.argv[1], sys.argv[2:]
app.api.__path__[:0] = extra_paths
importlib.import_module(target)
version = re.compile(r"app\.api\.v[0-9]+(\.|$)")
own = re.compile(re.escape(target) + r"(\.|$)")
print(json.dumps(sorted(name for name in sys.modules if version.match(name) and not own.match(name))))
"""


def foreign_version_modules(target: str, *extra_paths: Path) -> list[str]:
    """Import `target` in a fresh interpreter and return the other version modules in its sys.modules."""
    result = subprocess.run(  # noqa: S603 - fixed interpreter and arguments, no shell
        [sys.executable, "-c", PROBE, target, *map(str, extra_paths)],
        cwd=COMPONENT_DIR,
        capture_output=True,
        text=True,
        check=True,
    )
    modules: list[str] = json.loads(result.stdout)
    return modules


VERSIONS = sorted(module.name for module in pkgutil.iter_modules(app.api.__path__))


def test_req_003_finds_every_version_package() -> None:
    assert len(VERSIONS) >= 2


@pytest.mark.parametrize("version", VERSIONS)
def test_req_003_ac_1_version_loads_no_other_version(version: str) -> None:
    assert foreign_version_modules(f"app.api.{version}") == []


def test_req_003_ac_2_planted_cross_import_is_reported(tmp_path: Path) -> None:
    package = tmp_path / "v9"
    package.mkdir()
    (package / "__init__.py").write_text('import importlib\n\nimportlib.import_module("app.api.v2")\n')
    assert "app.api.v2" in foreign_version_modules("app.api.v9", tmp_path)
