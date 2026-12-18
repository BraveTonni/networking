import uuid
from typing import TYPE_CHECKING

from sqlalchemy import Boolean, ForeignKey, String, Text, UniqueConstraint, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin, UUIDPkMixin

if TYPE_CHECKING:
    from app.models.person import Person


class Relationship(UUIDPkMixin, TimestampMixin, Base):
    __tablename__ = "relationships"
    __table_args__ = (UniqueConstraint("person_a_id", "person_b_id", name="uq_relationship_pair"),)

    person_a_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("people.id", ondelete="CASCADE"), nullable=False, index=True)
    person_b_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("people.id", ondelete="CASCADE"), nullable=False, index=True)
    kind: Mapped[str] = mapped_column(String(120), nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    notes: Mapped[str | None] = mapped_column(Text)
    is_directed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    direction: Mapped[str | None] = mapped_column(String(8))

    person_a: Mapped["Person"] = relationship(foreign_keys=[person_a_id], lazy="joined")
    person_b: Mapped["Person"] = relationship(foreign_keys=[person_b_id], lazy="joined")
