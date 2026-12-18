from datetime import date
from typing import TYPE_CHECKING

from sqlalchemy import Boolean, Date, DateTime, JSON, String, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin, UUIDPkMixin

if TYPE_CHECKING:
    from app.models.document import Document
    from app.models.group import Group


class Person(UUIDPkMixin, TimestampMixin, Base):
    __tablename__ = "people"

    first_name: Mapped[str | None] = mapped_column(String(120))
    last_name: Mapped[str | None] = mapped_column(String(120))
    display_name: Mapped[str] = mapped_column(String(160), nullable=False, index=True)
    avatar_url: Mapped[str | None] = mapped_column(String(500))
    phone: Mapped[str | None] = mapped_column(String(60))
    email: Mapped[str | None] = mapped_column(String(200))
    telegram: Mapped[str | None] = mapped_column(String(120))
    social_links: Mapped[list | dict | None] = mapped_column(JSON)
    workplace: Mapped[str | None] = mapped_column(String(200))
    position: Mapped[str | None] = mapped_column(String(200))
    field: Mapped[str | None] = mapped_column(String(200), index=True)
    summary: Mapped[str | None] = mapped_column(Text)
    acquaintance_date: Mapped[date | None] = mapped_column(Date)
    acquaintance_source: Mapped[str | None] = mapped_column(String(300))
    is_self: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    groups: Mapped[list["Group"]] = relationship(
        secondary="people_groups", back_populates="people", lazy="selectin"
    )
    document: Mapped["Document | None"] = relationship(
        back_populates="person",
        uselist=False,
        cascade="all, delete-orphan",
        passive_deletes=True,
        lazy="selectin",
    )
