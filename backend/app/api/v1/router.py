from fastapi import APIRouter, Depends

from app.api.v1 import documents, graph, groups, interactions, people, relationships, search
from app.core.security import verify_token

api_router = APIRouter(dependencies=[Depends(verify_token)])

api_router.include_router(people.router)
api_router.include_router(relationships.router)
api_router.include_router(groups.router)
api_router.include_router(documents.router)
api_router.include_router(interactions.router)
api_router.include_router(graph.router)
api_router.include_router(search.router)
