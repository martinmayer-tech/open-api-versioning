"""User domain shared by every API version. Versions never import each other."""

from collections.abc import Mapping
from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True)
class User:
    id: int
    given_name: str
    family_name: str


class UserNotFound(LookupError):
    def __init__(self, user_id: int) -> None:
        super().__init__(f"No user has id {user_id}.")
        self.user_id = user_id


class UserRepository(Protocol):
    def find(self, user_id: int) -> User | None: ...


class InMemoryUserRepository:
    def __init__(self, users: Mapping[int, User]) -> None:
        self._users = dict(users)

    @classmethod
    def seeded(cls) -> "InMemoryUserRepository":
        return cls(
            {
                1: User(id=1, given_name="Ada", family_name="Lovelace"),
                2: User(id=2, given_name="Alan", family_name="Turing"),
            }
        )

    def find(self, user_id: int) -> User | None:
        return self._users.get(user_id)


class UserService:
    def __init__(self, repository: UserRepository) -> None:
        self._repository = repository

    def get(self, user_id: int) -> User:
        user = self._repository.find(user_id)
        if user is None:
            raise UserNotFound(user_id)
        return user
