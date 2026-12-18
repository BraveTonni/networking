import uuid

from datetime import datetime
from sqlalchemy import delete, select, update
from sqlalchemy.orm import Session

from app.models import GraphPosition


class GraphRepository:
    def __init__(self, db: Session):
        self.db = db

    def positions_map(self) -> dict[uuid.UUID, tuple[float, float]]:
        return {position.person_id: (position.x, position.y) for position in self.db.scalars(select(GraphPosition))}

    def save_positions(self, positions: list[tuple[uuid.UUID, float, float]]) -> None:
        existing = set(self.db.scalars(select(GraphPosition.person_id)))
        now = datetime.now()
        for person_id, x, y in positions:
            if person_id in existing:
                self.db.execute(
                    update(GraphPosition)
                    .where(GraphPosition.person_id == person_id)
                    .values(x=x, y=y, updated_at=now)
                )
            else:
                self.db.add(GraphPosition(person_id=person_id, x=x, y=y))
        self.db.flush()

    def reset_positions(self) -> None:
        self.db.execute(delete(GraphPosition))
        self.db.flush()
