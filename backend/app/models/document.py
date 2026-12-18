from typing import TYPE_CHECKING

import uuid

from sqlalchemy import ForeignKey, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin, UUIDPkMixin, utcnow

if TYPE_CHECKING:
    from app.models.person import Person


class Document(UUIDPkMixin, TimestampMixin, Base):
    __tablename__ = "documents"

    person_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("people.id", ondelete="CASCADE"), nullable=False, unique=True, index=True
    )
    content: Mapped[str] = mapped_column(Text, nullable=False, default="")

    person: Mapped["Person"] = relationship(back_populates="document")
