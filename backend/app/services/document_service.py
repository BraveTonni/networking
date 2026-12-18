import uuid

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models import Document, Person
from app.repositories import DocumentRepository, PersonRepository
from app.schemas.document import DocumentOut, DocumentUpdate


class DocumentService:
    def __init__(self, db: Session):
        self.db = db
        self.documents = DocumentRepository(db)
        self.people = PersonRepository(db)

    def _get_person_or_404(self, person_id: uuid.UUID) -> Person:
        person = self.people.get(person_id)
        if not person:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Человек не найден")
        return person

    def get(self, person_id: uuid.UUID) -> DocumentOut:
        self._get_person_or_404(person_id)
        document = self.documents.get_by_person(person_id)
        if document is None:
            document = self.documents.create(person_id, "")
        self.db.commit()
        return DocumentOut.model_validate(document)

    def update(self, person_id: uuid.UUID, content: str) -> DocumentOut:
        self._get_person_or_404(person_id)
        document = self.documents.get_by_person(person_id)
        if document is None:
            document = self.documents.create(person_id, content)
        else:
            self.documents.update(document, content)
        self.db.commit()
        return DocumentOut.model_validate(document)
