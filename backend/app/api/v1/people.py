import uuid

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.person import PersonCreate, PersonDetail, PersonOut, PersonUpdate
from app.services.person_service import PersonService

router = APIRouter(prefix="/people", tags=["people"])


@router.get("", response_model=list[PersonOut])
def list_people(q: str | None = None, group_id: uuid.UUID | None = None, db: Session = Depends(get_db)):
    return PersonService(db).list_people(q=q, group_id=group_id)


@router.post("", response_model=PersonOut, status_code=201)
def create_person(payload: PersonCreate, db: Session = Depends(get_db)):
    return PersonService(db).create(payload)


@router.get("/{person_id}", response_model=PersonDetail)
def get_person(person_id: uuid.UUID, db: Session = Depends(get_db)):
    return PersonService(db).get(person_id)


@router.patch("/{person_id}", response_model=PersonOut)
def update_person(person_id: uuid.UUID, payload: PersonUpdate, db: Session = Depends(get_db)):
    return PersonService(db).update(person_id, payload)


@router.delete("/{person_id}", status_code=204)
def delete_person(person_id: uuid.UUID, db: Session = Depends(get_db)):
    PersonService(db).delete(person_id)
    return None


@router.post("/{person_id}/avatar", response_model=PersonOut)
def upload_avatar(person_id: uuid.UUID, file: UploadFile = File(...), db: Session = Depends(get_db)):
    return PersonService(db).upload_avatar(person_id, file)
