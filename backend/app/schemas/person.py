import uuid
from datetime import date, datetime

from pydantic import BaseModel, EmailStr, Field

from app.schemas.common import OrmModel
from app.schemas.group import GroupOut
from app.schemas.interaction import InteractionOut


class PersonLite(OrmModel):
    id: uuid.UUID
    display_name: str
    avatar_url: str | None = None


class PersonCreate(BaseModel):
    display_name: str = Field(min_length=1, max_length=160)
    first_name: str | None = Field(default=None, max_length=120)
    last_name: str | None = Field(default=None, max_length=120)
    phone: str | None = Field(default=None, max_length=60)
    email: EmailStr | None = None
    telegram: str | None = Field(default=None, max_length=120)
    social_links: dict[str, str] | None = None
    workplace: str | None = Field(default=None, max_length=200)
    position: str | None = Field(default=None, max_length=200)
    field: str | None = Field(default=None, max_length=200)
    summary: str | None = None
    acquaintance_date: date | None = None
    acquaintance_source: str | None = Field(default=None, max_length=300)
    is_self: bool = False
    group_ids: list[uuid.UUID] = Field(default_factory=list)


class PersonUpdate(BaseModel):
    display_name: str | None = Field(default=None, min_length=1, max_length=160)
    first_name: str | None = Field(default=None, max_length=120)
    last_name: str | None = Field(default=None, max_length=120)
    phone: str | None = Field(default=None, max_length=60)
    email: EmailStr | None = None
    telegram: str | None = Field(default=None, max_length=120)
    social_links: dict[str, str] | None = None
    workplace: str | None = Field(default=None, max_length=200)
    position: str | None = Field(default=None, max_length=200)
    field: str | None = Field(default=None, max_length=200)
    summary: str | None = None
    acquaintance_date: date | None = None
    acquaintance_source: str | None = Field(default=None, max_length=300)
    is_self: bool | None = None
    group_ids: list[uuid.UUID] | None = None


class PersonOut(OrmModel):
    id: uuid.UUID
    display_name: str
    first_name: str | None
    last_name: str | None
    avatar_url: str | None
    phone: str | None
    email: str | None
    telegram: str | None
    social_links: dict | None
    workplace: str | None
    position: str | None
    field: str | None
    summary: str | None
    acquaintance_date: date | None
    acquaintance_source: str | None
    is_self: bool
    created_at: datetime
    updated_at: datetime
    groups: list[GroupOut] = []


class PersonDetail(PersonOut):
    last_interaction: InteractionOut | None = None
    mutual_with_self: list[PersonLite] = Field(default_factory=list)
