import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.graph import GraphOut, IsolatedOut, PathOut, PositionsUpdate
from app.services.graph_service import GraphService

router = APIRouter(prefix="/graph", tags=["graph"])


@router.get("", response_model=GraphOut)
def get_graph(db: Session = Depends(get_db)):
    return GraphService(db).get_graph()


@router.get("/paths", response_model=PathOut)
def find_path(
    from_id: uuid.UUID = Query(alias="from"),
    to_id: uuid.UUID = Query(alias="to"),
    db: Session = Depends(get_db),
):
    return GraphService(db).find_path(from_id=from_id, to_id=to_id)


@router.put("/positions", status_code=204)
def save_positions(payload: PositionsUpdate, db: Session = Depends(get_db)):
    GraphService(db).save_positions(payload.positions)
    return None


@router.delete("/positions", status_code=204)
def reset_positions(db: Session = Depends(get_db)):
    GraphService(db).reset_positions()
    return None


@router.get("/isolated", response_model=IsolatedOut)
def isolated(db: Session = Depends(get_db)):
    return GraphService(db).isolated()
