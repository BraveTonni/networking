import uuid

from fastapi import status
from sqlalchemy.orm import Session

from app.repositories import DocumentRepository, GroupRepository, PersonRepository
from app.schemas.group import GroupOut
from app.schemas.person import PersonOut
from app.schemas.search import DocumentHit, SearchOut


class SearchService:
    def __init__(self, db: Session):
        self.db = db
        self.people = PersonRepository(db)
        self.groups = GroupRepository(db)
        self.documents = DocumentRepository(db)

    def search(self, q: str) -> SearchOut:
        pattern = f"%{q}%"
        people = [PersonOut.model_validate(person) for person in self.people.list_filtered(q=q)]
        groups = [GroupOut.model_validate(group) for group in self.groups.search(pattern)]
        documents = self.documents.search(pattern)
        hits = []
        for document in documents:
            content = document.content or ""
            lowered = content.lower()
            index = lowered.find(q.lower())
            if index >= 0:
                start = max(0, index - 60)
                end = min(len(content), index + len(q) + 60)
                excerpt = content[start:end]
            else:
                excerpt = content[:200]
            person = self.people.get(document.person_id)
            hits.append(
                DocumentHit(
                    person_id=document.person_id,
                    person_name=person.display_name if person else "",
                    excerpt=excerpt,
                )
            )
        return SearchOut(people=people, groups=groups, documents=hits)
