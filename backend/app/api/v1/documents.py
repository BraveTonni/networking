import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.document import DocumentOut, DocumentUpdate
from app.services.document_service import DocumentService

router = APIRouter(tags=["documents"])


@router.get("/people/{person_id}/document", response_model=DocumentOut)
def get_document(person_id: uuid.UUID, db: Session = Depends(get_db)):
    return DocumentService(db).get(person_id)


@router.put("/people/{person_id}/document", response_model=DocumentOut)
def update_document(person_id: uuid.UUID, payload: DocumentUpdate, db: Session = Depends(get_db)):
    return DocumentService(db).update(person_id, payload.content)
