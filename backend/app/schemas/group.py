import uuid
from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.common import OrmModel


class GroupCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    color: str = Field(default="#6366f1", pattern=r"^#[0-9a-fA-F]{6}$")


class GroupUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    color: str | None = Field(default=None, pattern=r"^#[0-9a-fA-F]{6}$")


class GroupOut(OrmModel):
    id: uuid.UUID
    name: str
    color: str
    created_at: datetime
    updated_at: datetime
