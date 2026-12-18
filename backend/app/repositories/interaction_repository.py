from datetime import date, datetime
import uuid

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.models import Interaction


class InteractionRepository:
    def __init__(self, db: Session):
        self.db = db

    def list_for_person(self, person_id: uuid.UUID) -> list[Interaction]:
        stmt = (
            select(Interaction)
            .where(Interaction.person_id == person_id)
            .order_by(Interaction.occurred_at.desc(), Interaction.created_at.desc())
        )
        return list(self.db.scalars(stmt))

    def last_for_person(self, person_id: uuid.UUID) -> Interaction | None:
        stmt = (
            select(Interaction)
            .where(Interaction.person_id == person_id)
            .order_by(Interaction.occurred_at.desc(), Interaction.created_at.desc())
        )
        return self.db.scalars(stmt).first()

    def create(self, data: dict) -> Interaction:
        interaction = Interaction(**data)
        self.db.add(interaction)
        self.db.flush()
        return interaction

    def update(self, interaction: Interaction, data: dict) -> Interaction:
        for key, value in data.items():
            setattr(interaction, key, value)
        self.db.flush()
        return interaction

    def delete(self, interaction: Interaction) -> None:
        self.db.delete(interaction)
        self.db.flush()
