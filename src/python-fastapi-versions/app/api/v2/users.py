"""v2 users route."""

from typing import Annotated

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.core.users import UserService
from app.deps import UserId, get_user_service

router = APIRouter()


class UserV2(BaseModel):
    """User as served by v2, with camelCase field names."""

    id: int
    given_name: str = Field(alias="givenName")
    family_name: str = Field(alias="familyName")


@router.get(
    "/users/{id}",
    response_model=UserV2,
    responses={404: {"description": "No user has this id (USER_NOT_FOUND)."}},
)
def get_user(id: UserId, service: Annotated[UserService, Depends(get_user_service)]) -> UserV2:
    """Return the user with the given id, or let UserNotFound yield a 404."""
    user = service.get(id)
    return UserV2(id=user.id, givenName=user.given_name, familyName=user.family_name)
