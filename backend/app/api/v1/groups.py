import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.group import GroupCreate, GroupOut, GroupUpdate
from app.services.group_service import GroupService

router = APIRouter(prefix="/groups", tags=["groups"])


@router.get("", response_model=list[GroupOut])
def list_groups(db: Session = Depends(get_db)):
    return GroupService(db).list()


@router.post("", response_model=GroupOut, status_code=201)
def create_group(payload: GroupCreate, db: Session = Depends(get_db)):
    return GroupService(db).create(payload)


@router.patch("/{group_id}", response_model=GroupOut)
def update_group(group_id: uuid.UUID, payload: GroupUpdate, db: Session = Depends(get_db)):
    return GroupService(db).update(group_id, payload)


@router.delete("/{group_id}", status_code=204)
def delete_group(group_id: uuid.UUID, db: Session = Depends(get_db)):
    GroupService(db).delete(group_id)
    return None
