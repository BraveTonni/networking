import uuid

from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.models import Person, Relationship


class RelationshipRepository:
    def __init__(self, db: Session):
        self.db = db

    def list_all(self) -> list[Relationship]:
        return list(self.db.scalars(select(Relationship).order_by(Relationship.created_at)))

    def list_for_person(self, person_id: uuid.UUID) -> list[Relationship]:
        stmt = select(Relationship).where(
            or_(Relationship.person_a_id == person_id, Relationship.person_b_id == person_id)
        )
        return list(self.db.scalars(stmt))

    def get_by_pair(self, person_a_id: uuid.UUID, person_b_id: uuid.UUID) -> Relationship | None:
        return self.db.scalars(
            select(Relationship)
            .where(Relationship.person_a_id == person_a_id)
            .where(Relationship.person_b_id == person_b_id)
        ).first()

    def neighbors(self, person_id: uuid.UUID) -> list[Person]:
        outgoing = select(Relationship.person_b_id).where(Relationship.person_a_id == person_id)
        incoming = select(Relationship.person_a_id).where(Relationship.person_b_id == person_id)
        stmt = select(Person).where(Person.id.in_(outgoing.union(incoming))).order_by(Person.display_name)
        return list(self.db.scalars(stmt))

    def create(self, data: dict) -> Relationship:
        relationship = Relationship(**data)
        self.db.add(relationship)
        self.db.flush()
        return relationship

    def update(self, relationship: Relationship, data: dict) -> Relationship:
        for key, value in data.items():
            setattr(relationship, key, value)
        self.db.flush()
        return relationship

    def delete(self, relationship: Relationship) -> None:
        self.db.delete(relationship)
        self.db.flush()
