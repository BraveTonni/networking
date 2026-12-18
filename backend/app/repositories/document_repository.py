import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Document


class DocumentRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_person(self, person_id: uuid.UUID) -> Document | None:
        return self.db.scalars(select(Document).where(Document.person_id == person_id)).first()

    def create(self, person_id: uuid.UUID, content: str) -> Document:
        document = Document(person_id=person_id, content=content)
        self.db.add(document)
        self.db.flush()
        return document

    def update(self, document: Document, content: str) -> Document:
        document.content = content
        self.db.flush()
        return document

    def search(self, pattern: str) -> list[Document]:
        return list(self.db.scalars(select(Document).where(Document.content.ilike(pattern))))
