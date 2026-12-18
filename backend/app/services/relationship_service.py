import uuid

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models import Person, Relationship
from app.repositories import PersonRepository, RelationshipRepository
from app.schemas.relationship import RelationshipCreate, RelationshipOut, RelationshipUpdate


def _relationship_out(relationship: Relationship) -> RelationshipOut:
    if relationship.is_directed and relationship.direction == "b_to_a":
        from_person_id = relationship.person_b_id
        to_person_id = relationship.person_a_id
    else:
        from_person_id = relationship.person_a_id
        to_person_id = relationship.person_b_id
    return RelationshipOut(
        id=relationship.id,
        from_person_id=from_person_id,
        to_person_id=to_person_id,
        kind=relationship.kind,
        description=relationship.description,
        notes=relationship.notes,
        is_directed=relationship.is_directed,
        created_at=relationship.created_at,
        updated_at=relationship.updated_at,
    )


class RelationshipService:
    def __init__(self, db: Session):
        self.db = db
        self.people = PersonRepository(db)
        self.relationships = RelationshipRepository(db)

    def list_neighbors(self, person_id: uuid.UUID):
        return self.relationships.neighbors(person_id)

    def _get_or_404_person(self, person_id: uuid.UUID) -> Person:
        person = self.people.get(person_id)
        if not person:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Человек не найден")
        return person

    def _get_relationship_or_404(self, relationship_id: uuid.UUID) -> Relationship:
        relationship = self.db.get(Relationship, relationship_id)
        if not relationship:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Связь не найдена")
        return relationship

    def list(self, person_id: uuid.UUID | None = None) -> list[RelationshipOut]:
        if person_id is not None:
            self._get_or_404_person(person_id)
            relationships = self.relationships.list_for_person(person_id)
        else:
            relationships = self.relationships.list_all()
        return [_relationship_out(relationship) for relationship in relationships]

    def create(self, payload: RelationshipCreate) -> RelationshipOut:
        if payload.from_person_id == payload.to_person_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="Нельзя создать связь с самим собой"
            )
        self._get_or_404_person(payload.from_person_id)
        self._get_or_404_person(payload.to_person_id)
        person_a_id, person_b_id = sorted([payload.from_person_id, payload.to_person_id], key=str)
        existing = self.relationships.get_by_pair(person_a_id, person_b_id)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT, detail="Связь между этими людьми уже существует"
            )
        direction = None
        if payload.is_directed:
            direction = "a_to_b" if payload.from_person_id == person_a_id else "b_to_a"
        relationship = self.relationships.create(
            {
                "person_a_id": person_a_id,
                "person_b_id": person_b_id,
                "kind": payload.kind,
                "description": payload.description,
                "notes": payload.notes,
                "is_directed": payload.is_directed,
                "direction": direction,
            }
        )
        self.db.commit()
        return _relationship_out(relationship)

    def update(self, relationship_id: uuid.UUID, payload: RelationshipUpdate) -> RelationshipOut:
        relationship = self._get_relationship_or_404(relationship_id)
        data = payload.model_dump(exclude_unset=True)
        if "is_directed" in data:
            relationship.is_directed = bool(data.pop("is_directed"))
            if not relationship.is_directed:
                relationship.direction = None
            elif relationship.direction is None:
                relationship.direction = "a_to_b"
        self.relationships.update(relationship, data)
        self.db.commit()
        return _relationship_out(relationship)

    def delete(self, relationship_id: uuid.UUID) -> None:
        relationship = self._get_relationship_or_404(relationship_id)
        self.relationships.delete(relationship)
        self.db.commit()
