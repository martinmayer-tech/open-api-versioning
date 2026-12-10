"""v1 users route: a user is served with a single `name` field."""

from typing import Annotated

from fastapi import APIRouter, Depends
from pydantic import BaseModel

from app.core.users import UserService
from app.deps import UserId, get_user_service

router = APIRouter()


class UserV1(BaseModel):
    """v1 response shape."""

    id: int
    name: str


@router.get(
    "/users/{id}",
    response_model=UserV1,
    responses={404: {"description": "No user has this id (USER_NOT_FOUND)."}},
)
def get_user(id: UserId, service: Annotated[UserService, Depends(get_user_service)]) -> UserV1:
    """Return the user with the given id in the v1 shape."""
    user = service.get(id)
    return UserV1(id=user.id, name=f"{user.given_name} {user.family_name}")
