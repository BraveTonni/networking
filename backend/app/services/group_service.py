import uuid

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models import Group
from app.repositories import GroupRepository
from app.schemas.group import GroupCreate, GroupOut, GroupUpdate


class GroupService:
    def __init__(self, db: Session):
        self.db = db
        self.groups = GroupRepository(db)

    def list(self) -> list[GroupOut]:
        groups = self.groups.list_all()
        return [GroupOut.model_validate(group) for group in groups]

    def _get_or_404(self, group_id: uuid.UUID):
        group = self.groups.get(group_id)
        if not group:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Группа не найдена")
        return group

    def create(self, payload: GroupCreate) -> GroupOut:
        existing = self.groups.get_by_name(payload.name)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT, detail="Группа с таким названием уже существует"
            )
        group = self.groups.create({"name": payload.name, "color": payload.color})
        self.db.commit()
        return GroupOut.model_validate(group)

    def update(self, group_id: uuid.UUID, payload: GroupUpdate) -> GroupOut:
        group = self._get_or_404(group_id)
        data = payload.model_dump(exclude_unset=True)
        if "name" in data and data["name"] != group.name:
            existing = self.groups.get_by_name(data["name"])
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT, detail="Группа с таким названием уже существует"
                )
        self.groups.update(group, data)
        self.db.commit()
        return GroupOut.model_validate(group)

    def delete(self, group_id: uuid.UUID) -> None:
        group = self._get_or_404(group_id)
        self.groups.delete(group)
        self.db.commit()
