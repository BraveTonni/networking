import uuid

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models import Person
from app.repositories import GraphRepository, PersonRepository, RelationshipRepository
from app.schemas.graph import GraphEdge, GraphNode, GraphOut, IsolatedOut, PathOut
from app.schemas.person import PersonLite
from app.services.relationship_service import _relationship_out


class GraphService:
    def __init__(self, db: Session):
        self.db = db
        self.people = PersonRepository(db)
        self.graph = GraphRepository(db)
        self.relationships = RelationshipRepository(db)

    def get_graph(self) -> GraphOut:
        people = self.people.list_all()
        positions = self.graph.positions_map()
        nodes = []
        for person in people:
            color = person.groups[0].color if person.groups else "#6366f1"
            position = positions.get(person.id)
            nodes.append(
                GraphNode(
                    id=person.id,
                    label=person.display_name,
                    avatar_url=person.avatar_url,
                    color=color,
                    field=person.field,
                    group_ids=[group.id for group in person.groups],
                    x=position[0] if position else None,
                    y=position[1] if position else None,
                )
            )
        edges = [
            GraphEdge(
                id=relationship.id,
                source=relationship.person_a_id,
                target=relationship.person_b_id,
                kind=relationship.kind,
                description=relationship.description,
                is_directed=relationship.is_directed,
            )
            for relationship in self.relationships.list_all()
        ]
        return GraphOut(nodes=nodes, edges=edges)

    def save_positions(self, positions) -> None:
        self.graph.save_positions([(p.person_id, p.x, p.y) for p in positions])
        self.db.commit()

    def reset_positions(self) -> None:
        self.graph.reset_positions()
        self.db.commit()

    def find_path(self, from_id: uuid.UUID, to_id: uuid.UUID) -> PathOut:
        people = {person.id: person for person in self.people.list_all()}
        if from_id not in people:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Начальный человек не найден")
        if to_id not in people:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Целевой человек не найден")
        if from_id == to_id:
            return PathOut(found=True, distance=0, people=[PersonLite.model_validate(people[from_id])])

        adjacency: dict[uuid.UUID, list[tuple[uuid.UUID, uuid.UUID]]] = {}
        for relationship in self.relationships.list_all():
            adjacency.setdefault(relationship.person_a_id, []).append((relationship.person_b_id, relationship.id))
            adjacency.setdefault(relationship.person_b_id, []).append((relationship.person_a_id, relationship.id))

        previous: dict[uuid.UUID, tuple[uuid.UUID, uuid.UUID]] = {}
        visited = {from_id}
        queue = [from_id]
        while queue:
            current = queue.pop(0)
            if current == to_id:
                break
            for neighbor, relationship_id in adjacency.get(current, []):
                if neighbor in visited:
                    continue
                visited.add(neighbor)
                previous[neighbor] = (current, relationship_id)
                queue.append(neighbor)

        if to_id not in previous:
            return PathOut(found=False, distance=0)

        path_person_ids = [to_id]
        path_relationship_ids = []
        current = to_id
        while current != from_id:
            previous_id, relationship_id = previous[current]
            path_person_ids.append(previous_id)
            path_relationship_ids.append(relationship_id)
            current = previous_id
        path_person_ids.reverse()
        path_relationship_ids.reverse()

        relationship_map = {r.id: r for r in self.relationships.list_all()}
        return PathOut(
            found=True,
            distance=len(path_person_ids) - 1,
            people=[PersonLite.model_validate(people[person_id]) for person_id in path_person_ids],
            relationships=[_relationship_out(relationship_map[relationship_id]) for relationship_id in path_relationship_ids],
        )

    def isolated(self) -> IsolatedOut:
        people = self.people.isolated()
        return IsolatedOut(people=[PersonLite.model_validate(person) for person in people])
