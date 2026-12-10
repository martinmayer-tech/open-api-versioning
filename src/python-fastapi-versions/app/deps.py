"""Dependency providers and shared path types. Routes declare these, and tests override the providers."""

from functools import lru_cache
from typing import Annotated

from fastapi import Path

from app.core.users import InMemoryUserRepository, UserService

MAX_USER_ID = 2_147_483_647

# ADR-0030: an id outside 1 to 2147483647 gets the 422 that a non-integer id gets.
UserId = Annotated[int, Path(ge=1, le=MAX_USER_ID)]


@lru_cache
def get_user_service() -> UserService:
    return UserService(InMemoryUserRepository.seeded())
