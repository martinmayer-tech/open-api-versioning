"""v2 users route."""

from typing import Annotated

from fastapi import APIRouter, Depends
from pydantic import BaseModel, ConfigDict, Field

from app.core.users import UserService
from app.deps import get_user_service

router = APIRouter()


class UserV2(BaseModel):
    """User as served by v2, with camelCase field names."""

    model_config = ConfigDict(populate_by_name=True)

    id: int
    given_name: str = Field(alias="givenName")
    family_name: str = Field(alias="familyName")


@router.get("/users/{id}", response_model=UserV2)
def get_user(id: int, service: Annotated[UserService, Depends(get_user_service)]) -> UserV2:
    """Return the user with the given id, or let UserNotFound yield a 404."""
    user = service.get(id)
    return UserV2(id=user.id, given_name=user.given_name, family_name=user.family_name)
