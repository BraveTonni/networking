import uuid

from sqlalchemy import delete, select, update
from sqlalchemy.orm import Session

from app.models import Group, Person, Relationship


class PersonRepository:
    def __init__(self, db: Session):
        self.db = db

    def list_all(self) -> list[Person]:
        return list(self.db.scalars(select(Person).order_by(Person.display_name)))

    def list_filtered(self, q: str | None = None, group_id: uuid.UUID | None = None) -> list[Person]:
        stmt = select(Person).order_by(Person.display_name)
        if q:
            pattern = f"%{q}%"
            stmt = stmt.where(
                Person.display_name.ilike(pattern)
                | Person.first_name.ilike(pattern)
                | Person.last_name.ilike(pattern)
                | Person.email.ilike(pattern)
                | Person.phone.ilike(pattern)
                | Person.telegram.ilike(pattern)
                | Person.workplace.ilike(pattern)
                | Person.position.ilike(pattern)
                | Person.field.ilike(pattern)
                | Person.summary.ilike(pattern)
            )
        if group_id is not None:
            stmt = stmt.where(Person.groups.any(Group.id == group_id))
        return list(self.db.scalars(stmt))

    def get(self, person_id: uuid.UUID) -> Person | None:
        return self.db.get(Person, person_id)

    def get_by_ids(self, person_ids: list[uuid.UUID]) -> list[Person]:
        if not person_ids:
            return []
        return list(self.db.scalars(select(Person).where(Person.id.in_(person_ids))))

    def get_self(self) -> Person | None:
        return self.db.scalars(select(Person).where(Person.is_self.is_(True))).first()

    def create(self, data: dict) -> Person:
        person = Person(**data)
        self.db.add(person)
        self.db.flush()
        return person

    def update(self, person: Person, data: dict) -> Person:
        for key, value in data.items():
            setattr(person, key, value)
        self.db.flush()
        return person

    def delete(self, person: Person) -> None:
        self.db.delete(person)
        self.db.flush()

    def set_groups(self, person: Person, groups: list[Group]) -> None:
        person.groups = groups
        self.db.flush()

    def clear_self_flag(self, keep_person_id: uuid.UUID) -> None:
        self.db.execute(
            update(Person).where(Person.id != keep_person_id, Person.is_self.is_(True)).values(is_self=False)
        )

    def isolated(self) -> list[Person]:
        outgoing = select(Relationship.person_a_id)
        incoming = select(Relationship.person_b_id)
        stmt = select(Person).where(Person.id.not_in(outgoing.union(incoming))).order_by(Person.display_name)
        return list(self.db.scalars(stmt))
