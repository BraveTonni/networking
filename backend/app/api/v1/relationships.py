import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.relationship import RelationshipCreate, RelationshipOut, RelationshipUpdate
from app.services.relationship_service import RelationshipService

router = APIRouter(prefix="/relationships", tags=["relationships"])


@router.get("", response_model=list[RelationshipOut])
def list_relationships(
    person_id: uuid.UUID | None = None, db: Session = Depends(get_db)
):
    return RelationshipService(db).list(person_id=person_id)


@router.post("", response_model=RelationshipOut, status_code=201)
def create_relationship(payload: RelationshipCreate, db: Session = Depends(get_db)):
    return RelationshipService(db).create(payload)


@router.patch("/{relationship_id}", response_model=RelationshipOut)
def update_relationship(
    relationship_id: uuid.UUID, payload: RelationshipUpdate, db: Session = Depends(get_db)
):
    return RelationshipService(db).update(relationship_id, payload)


@router.delete("/{relationship_id}", status_code=204)
def delete_relationship(relationship_id: uuid.UUID, db: Session = Depends(get_db)):
    RelationshipService(db).delete(relationship_id)
    return None
