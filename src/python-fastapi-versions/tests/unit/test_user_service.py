"""REQ-003: the shared UserService that every version calls."""

import pytest

from app.core.users import InMemoryUserRepository, User, UserNotFound, UserService


def test_req_003_service_returns_seeded_user() -> None:
    service = UserService(InMemoryUserRepository.seeded())

    assert service.get(1) == User(id=1, given_name="Ada", family_name="Lovelace")


def test_req_003_service_raises_for_unknown_id() -> None:
    service = UserService(InMemoryUserRepository.seeded())

    with pytest.raises(UserNotFound) as error:
        service.get(999)

    assert error.value.user_id == 999


def test_req_003_service_reads_from_injected_repository() -> None:
    repository = InMemoryUserRepository({7: User(id=7, given_name="Grace", family_name="Hopper")})

    assert UserService(repository).get(7).family_name == "Hopper"
