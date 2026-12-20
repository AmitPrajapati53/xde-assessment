from fastapi import APIRouter, Depends, Query, status

from app.deps import get_current_user
from app.models import User
from app.schemas.search import ArtworkSearchResponse
from app.services import artic

router = APIRouter(prefix="/search", tags=["search"])


@router.get("", response_model=ArtworkSearchResponse, status_code=status.HTTP_200_OK)
async def search(
    q: str = Query(..., description="Artwork search keyword"),
    page: int = Query(1, ge=1, description="1-indexed page number"),
    limit: int = Query(12, ge=1, le=24, description="Results per page (1-24)"),
    _current_user: User = Depends(get_current_user),
) -> ArtworkSearchResponse:
    return await artic.search_artworks(query=q, page=page, limit=limit)
