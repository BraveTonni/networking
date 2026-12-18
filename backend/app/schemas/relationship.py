import uuid
from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.common import OrmModel


class RelationshipCreate(BaseModel):
    from_person_id: uuid.UUID
    to_person_id: uuid.UUID
    kind: str = Field(min_length=1, max_length=120)
    description: str | None = None
    notes: str | None = None
    is_directed: bool = False


class RelationshipUpdate(BaseModel):
    kind: str | None = Field(default=None, min_length=1, max_length=120)
    description: str | None = None
    notes: str | None = None
    is_directed: bool | None = None


class RelationshipOut(OrmModel):
    id: uuid.UUID
    from_person_id: uuid.UUID
    to_person_id: uuid.UUID
    kind: str
    description: str | None
    notes: str | None
    is_directed: bool
    created_at: datetime
    updated_at: datetime
