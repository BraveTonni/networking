import uuid

from pydantic import BaseModel

from app.schemas.group import GroupOut
from app.schemas.person import PersonOut


class DocumentHit(BaseModel):
    person_id: uuid.UUID
    person_name: str
    excerpt: str


class SearchOut(BaseModel):
    people: list[PersonOut]
    groups: list[GroupOut]
    documents: list[DocumentHit]
