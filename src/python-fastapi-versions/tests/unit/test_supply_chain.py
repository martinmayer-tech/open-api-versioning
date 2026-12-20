"""REQ-003: hashed, split locks and a hardened workflow."""

import re
import tomllib
from pathlib import Path

import pytest

COMPONENT_DIR = Path(__file__).resolve().parents[2]
WORKFLOW = COMPONENT_DIR.parents[1] / ".github" / "workflows" / "python-fastapi-versions.yml"
TEST_PACKAGES = {"pytest", "pytest-cov", "coverage", "httpx2", "httpcore2", "iniconfig", "pluggy", "pygments"}
PIN = re.compile(r"^([A-Za-z0-9_.-]+)==\S+ \\$")


def _packages(lock: str) -> dict[str, list[str]]:
    """Map each pinned package in a lock to the hash lines that follow it."""
    packages: dict[str, list[str]] = {}
    current = None
    for line in (COMPONENT_DIR / lock).read_text().splitlines():
        if match := PIN.match(line):
            current = match.group(1).lower().replace("_", "-")
            packages[current] = []
        elif current and line.strip().startswith("--hash=sha256:"):
            packages[current].append(line.strip())
    return packages


@pytest.mark.parametrize("lock", ["requirements.lock", "requirements-dev.lock"])
def test_req_003_ac_1_every_pin_carries_a_hash(lock: str) -> None:
    packages = _packages(lock)
    assert len(packages) >= 10
    assert all(hashes for hashes in packages.values())


def test_req_003_ac_1_runtime_lock_names_no_test_package() -> None:
    runtime = set(_packages("requirements.lock"))
    assert {"fastapi", "uvicorn", "starlette", "pydantic"} <= runtime
    assert runtime.isdisjoint(TEST_PACKAGES)


def test_req_003_ac_1_dev_lock_adds_the_test_packages() -> None:
    dev = set(_packages("requirements-dev.lock"))
    assert set(_packages("requirements.lock")) <= dev
    assert {"pytest", "pytest-cov", "httpx2"} <= dev


def test_req_003_ac_2_workflow_is_hardened() -> None:
    text = WORKFLOW.read_text()
    assert "ubuntu-latest" not in text
    assert text.count("runs-on: ubuntu-24.04") == 2
    assert "--require-hashes -r requirements-dev.lock" in text
    assert "pip install --no-deps -e ." not in text
    assert "sys.version_info[:2] == (3, 12)" in text
    assert "cancel-in-progress: ${{ github.ref != 'refs/heads/main' }}" in text
    assert "osv-scanner-action@" in text
    assert "--lockfile=requirements.txt:./src/python-fastapi-versions/requirements-dev.lock" in text
    for line in text.splitlines():
        if "uses:" in line:
            assert re.search(r"@[0-9a-f]{40} # v\d+\.\d+\.\d+$", line), line


def test_req_004_ac_3_workflow_triggers_on_main_only() -> None:
    text = WORKFLOW.read_text()
    assert "master" not in text
    assert text.count("branches: [ main ]") == 2


def test_req_004_ac_1_ci_runs_ruff_and_mypy() -> None:
    text = WORKFLOW.read_text()
    assert "run: .venv/bin/ruff check ." in text
    assert "run: .venv/bin/ruff format --check ." in text
    assert "run: .venv/bin/mypy" in text
    assert text.index("--require-hashes") < text.index(".venv/bin/ruff check")


def test_req_004_ac_1_dev_lock_pins_ruff_and_mypy_with_hashes() -> None:
    dev = _packages("requirements-dev.lock")
    assert dev.get("ruff")
    assert dev.get("mypy")
    assert set(_packages("requirements.lock")).isdisjoint({"ruff", "mypy"})


def test_req_004_ac_2_package_version_matches_the_manifest() -> None:
    """pyproject.toml, component.yml and the OpenAPI spec carry one version."""
    pyproject = tomllib.loads((COMPONENT_DIR / "pyproject.toml").read_text())["project"]["version"]
    manifest = re.search(r'^version: "([^"]+)"', (COMPONENT_DIR / "component.yml").read_text(), re.MULTILINE)
    spec = re.search(r"^  version: (\S+)$", (COMPONENT_DIR / "docs" / "openapi-spec.yaml").read_text(), re.MULTILINE)
    assert manifest is not None
    assert spec is not None
    assert pyproject == manifest.group(1) == spec.group(1)
