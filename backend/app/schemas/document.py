import uuid
from datetime import datetime

from pydantic import BaseModel

from app.schemas.common import OrmModel


class DocumentOut(OrmModel):
    id: uuid.UUID
    person_id: uuid.UUID
    content: str
    created_at: datetime
    updated_at: datetime


class DocumentUpdate(BaseModel):
    content: str
