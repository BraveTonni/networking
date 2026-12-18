import uuid

from pathlib import Path

from fastapi import HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models import Group, Person
from app.repositories import (
    AttachmentRepository,
    DocumentRepository,
    GroupRepository,
    InteractionRepository,
    PersonRepository,
)
from app.schemas.person import PersonCreate, PersonDetail, PersonLite, PersonOut, PersonUpdate

ALLOWED_IMAGE_TYPES = {"image/png": ".png", "image/jpeg": ".jpg", "image/webp": ".webp"}


DOCUMENT_TEMPLATE_SECTIONS = [
    "Основная информация",
    "Контакты",
    "Биография",
    "Сфера деятельности",
    "Навыки и компетенции",
    "Интересы",
    "История знакомства",
    "История взаимодействий",
    "Связи",
    "Возможности сотрудничества",
    "Личные заметки",
]


def build_document_template(display_name: str) -> str:
    lines = [f"# {display_name}"]
    for section in DOCUMENT_TEMPLATE_SECTIONS:
        lines.append(f"\n## {section}")
    return "\n".join(lines)


class PersonService:
    def __init__(self, db: Session):
        self.db = db
        self.people = PersonRepository(db)
        self.groups = GroupRepository(db)
        self.documents = DocumentRepository(db)
        self.interactions = InteractionRepository(db)
        self.attachments = AttachmentRepository(db)

    def _get_or_404(self, person_id: uuid.UUID) -> Person:
        person = self.people.get(person_id)
        if not person:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Человек не найден")
        return person

    def _resolve_groups(self, group_ids: list[uuid.UUID]) -> list[Group]:
        groups = self.groups.get_by_ids(group_ids)
        if len(groups) != len(group_ids):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Одна или несколько групп не найдены",
            )
        return groups

    def list_people(self, q: str | None = None, group_id: uuid.UUID | None = None) -> list[PersonOut]:
        people = self.people.list_filtered(q=q, group_id=group_id)
        return [PersonOut.model_validate(person) for person in people]

    def get(self, person_id: uuid.UUID) -> PersonDetail:
        person = self._get_or_404(person_id)
        last_interaction = self.interactions.last_for_person(person.id)
        self_person = self.people.get_self()
        mutual_with_self: list[PersonLite] = []
        if self_person and self_person.id != person.id:
            mutual_with_self = self._mutual_acquaintances(self_person.id, person.id)
        return PersonDetail(
            **PersonOut.model_validate(person).model_dump(),
            last_interaction=last_interaction,
            mutual_with_self=mutual_with_self,
        )

    def _mutual_acquaintances(self, person_a_id: uuid.UUID, person_b_id: uuid.UUID) -> list[PersonLite]:
        from app.services.relationship_service import RelationshipService

        service = RelationshipService(self.db)
        neighbors_a = {p.id for p in service.list_neighbors(person_a_id)}
        neighbors_b = service.list_neighbors(person_b_id)
        return [PersonLite.model_validate(p) for p in neighbors_b if p.id in neighbors_a]

    def create(self, payload: PersonCreate) -> PersonOut:
        groups = self._resolve_groups(payload.group_ids)
        data = payload.model_dump(exclude={"group_ids"})
        person = self.people.create(data)
        self.people.set_groups(person, groups)
        self.documents.create(person.id, build_document_template(person.display_name))
        if payload.is_self:
            self.people.clear_self_flag(person.id)
        self.db.commit()
        return PersonOut.model_validate(person)

    def update(self, person_id: uuid.UUID, payload: PersonUpdate) -> PersonOut:
        person = self._get_or_404(person_id)
        data = payload.model_dump(exclude_unset=True, exclude={"group_ids"})
        groups: list[Group] | None = None
        if payload.group_ids is not None:
            groups = self._resolve_groups(payload.group_ids)
        if data.get("is_self"):
            self.people.clear_self_flag(person.id)
        self.people.update(person, data)
        if groups is not None:
            self.people.set_groups(person, groups)
        self.db.commit()
        return PersonOut.model_validate(person)

    def delete(self, person_id: uuid.UUID) -> None:
        person = self._get_or_404(person_id)
        self.people.delete(person)
        self.db.commit()

    def upload_avatar(self, person_id: uuid.UUID, file: UploadFile) -> PersonOut:
        person = self._get_or_404(person_id)
        content_type = (file.content_type or "").lower()
        if content_type not in ALLOWED_IMAGE_TYPES:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Допустимы только изображения PNG, JPEG или WebP",
            )
        max_bytes = get_settings().max_upload_mb * 1024 * 1024
        content = file.file.read(max_bytes + 1)
        if len(content) > max_bytes:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail=f"Файл слишком большой (максимум {get_settings().max_upload_mb} МБ)",
            )
        ext = ALLOWED_IMAGE_TYPES[content_type]
        filename = f"{person.id}{ext}"
        upload_dir = Path(get_settings().upload_dir)
        upload_dir.mkdir(parents=True, exist_ok=True)
        (upload_dir / filename).write_bytes(content)
        self.attachments.create(
            {
                "person_id": person.id,
                "filename": file.filename or filename,
                "storage_path": filename,
                "mime_type": content_type,
                "size_bytes": len(content),
            }
        )
        person.avatar_url = f"/uploads/{filename}"
        self.db.commit()
        return PersonOut.model_validate(person)
