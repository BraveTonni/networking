import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.interaction import InteractionCreate, InteractionOut, InteractionUpdate
from app.services.interaction_service import InteractionService

router = APIRouter(tags=["interactions"])


@router.get("/people/{person_id}/interactions", response_model=list[InteractionOut])
def list_interactions(person_id: uuid.UUID, db: Session = Depends(get_db)):
    return InteractionService(db).list_for_person(person_id)


@router.post("/people/{person_id}/interactions", response_model=InteractionOut, status_code=201)
def create_interaction(person_id: uuid.UUID, payload: InteractionCreate, db: Session = Depends(get_db)):
    return InteractionService(db).create(person_id, payload)


@router.patch("/interactions/{interaction_id}", response_model=InteractionOut)
def update_interaction(interaction_id: uuid.UUID, payload: InteractionUpdate, db: Session = Depends(get_db)):
    return InteractionService(db).update(interaction_id, payload)


@router.delete("/interactions/{interaction_id}", status_code=204)
def delete_interaction(interaction_id: uuid.UUID, db: Session = Depends(get_db)):
    InteractionService(db).delete(interaction_id)
    return None
