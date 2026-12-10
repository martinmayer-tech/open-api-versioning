"""Dependency providers. Routes declare these with Depends, and tests override them."""

from functools import lru_cache

from app.core.users import InMemoryUserRepository, UserService


@lru_cache
def get_user_service() -> UserService:
    return UserService(InMemoryUserRepository.seeded())
