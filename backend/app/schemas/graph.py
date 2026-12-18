import uuid

from pydantic import BaseModel, Field

from app.schemas.person import PersonLite
from app.schemas.relationship import RelationshipOut


class GraphNode(BaseModel):
    id: uuid.UUID
    label: str
    avatar_url: str | None = None
    color: str = "#6366f1"
    field: str | None = None
    group_ids: list[uuid.UUID] = Field(default_factory=list)
    x: float | None = None
    y: float | None = None


class GraphEdge(BaseModel):
    id: uuid.UUID
    source: uuid.UUID
    target: uuid.UUID
    kind: str
    description: str | None = None
    is_directed: bool = False


class GraphOut(BaseModel):
    nodes: list[GraphNode]
    edges: list[GraphEdge]


class Position(BaseModel):
    person_id: uuid.UUID
    x: float
    y: float


class PositionsUpdate(BaseModel):
    positions: list[Position]


class PathOut(BaseModel):
    found: bool
    distance: int
    people: list[PersonLite] = Field(default_factory=list)
    relationships: list[RelationshipOut] = Field(default_factory=list)


class IsolatedOut(BaseModel):
    people: list[PersonLite]
