import uuid
from datetime import date, datetime
from enum import Enum

from pydantic import BaseModel, Field

from app.schemas.common import OrmModel


class InteractionKind(str, Enum):
    meeting = "meeting"
    call = "call"
    chat = "chat"
    collaboration = "collaboration"
    business_meeting = "business_meeting"
    other = "other"


class InteractionCreate(BaseModel):
    kind: InteractionKind
    occurred_at: date
    summary: str = Field(min_length=1, max_length=300)
    notes: str | None = None


class InteractionUpdate(BaseModel):
    kind: InteractionKind | None = None
    occurred_at: date | None = None
    summary: str | None = Field(default=None, min_length=1, max_length=300)
    notes: str | None = None


class InteractionOut(OrmModel):
    id: uuid.UUID
    person_id: uuid.UUID
    kind: InteractionKind
    occurred_at: date
    summary: str
    notes: str | None
    created_at: datetime
