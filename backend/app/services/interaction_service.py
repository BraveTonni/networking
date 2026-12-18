import uuid

from fastapi import status
from sqlalchemy.orm import Session

from app.models import Interaction, Person
from app.repositories import InteractionRepository, PersonRepository
from app.schemas.interaction import InteractionCreate, InteractionOut, InteractionUpdate


class InteractionService:
    def __init__(self, db: Session):
        self.db = db
        self.people = PersonRepository(db)
        self.interactions = InteractionRepository(db)

    def _get_person_or_404(self, person_id: uuid.UUID) -> Person:
        person = self.people.get(person_id)
        if not person:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Человек не найден")
        return person

    def list_for_person(self, person_id: uuid.UUID) -> list[InteractionOut]:
        self._get_person_or_404(person_id)
        interactions = self.interactions.list_for_person(person_id)
        return [InteractionOut.model_validate(interaction) for interaction in interactions]

    def create(self, person_id: uuid.UUID, payload: InteractionCreate) -> InteractionOut:
        self._get_person_or_404(person_id)
        interaction = self.interactions.create(
            {
                "person_id": person_id,
                "kind": payload.kind,
                "occurred_at": payload.occurred_at,
                "summary": payload.summary,
                "notes": payload.notes,
            }
        )
        self.db.commit()
        return InteractionOut.model_validate(interaction)

    def update(self, interaction_id: uuid.UUID, payload: InteractionUpdate) -> InteractionOut:
        interaction = self.db.get(Interaction, interaction_id)
        if not interaction:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Запись не найдена")
        data = payload.model_dump(exclude_unset=True)
        for key, value in data.items():
            setattr(interaction, key, value)
        self.db.flush()
        self.db.commit()
        return InteractionOut.model_validate(interaction)

    def delete(self, interaction_id: uuid.UUID) -> None:
        interaction = self.db.get(Interaction, interaction_id)
        if not interaction:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Запись не найдена")
        self.db.delete(interaction)
        self.db.commit()
