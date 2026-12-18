import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Group


class GroupRepository:
    def __init__(self, db: Session):
        self.db = db

    def list_all(self) -> list[Group]:
        return list(self.db.scalars(select(Group).order_by(Group.name)))

    def get(self, group_id: uuid.UUID) -> Group | None:
        return self.db.get(Group, group_id)

    def get_by_name(self, name: str) -> Group | None:
        return self.db.scalars(select(Group).where(Group.name == name)).first()

    def get_by_ids(self, group_ids: list[uuid.UUID]) -> list[Group]:
        if not group_ids:
            return []
        return list(self.db.scalars(select(Group).where(Group.id.in_(group_ids))))

    def search(self, pattern: str) -> list[Group]:
        return list(self.db.scalars(select(Group).where(Group.name.ilike(pattern))))

    def create(self, data: dict) -> Group:
        group = Group(**data)
        self.db.add(group)
        self.db.flush()
        return group

    def update(self, group: Group, data: dict) -> Group:
        for key, value in data.items():
            setattr(group, key, value)
        self.db.flush()
        return group

    def delete(self, group: Group) -> None:
        self.db.delete(group)
        self.db.flush()
