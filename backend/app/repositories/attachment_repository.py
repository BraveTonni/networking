import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Attachment


class AttachmentRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, data: dict) -> Attachment:
        attachment = Attachment(**data)
        self.db.add(attachment)
        self.db.flush()
        return attachment

    def list_for_person(self, person_id: uuid.UUID) -> list[Attachment]:
        return list(self.db.scalars(select(Attachment).where(Attachment.person_id == person_id)))
