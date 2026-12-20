import re

import httpx
from fastapi import APIRouter, Depends, Query, Response, status

from app.config import settings
from app.deps import get_current_user
from app.errors import AppError
from app.models import User
from app.schemas.search import ArtworkSearchResponse
from app.services import artic

router = APIRouter(prefix="/search", tags=["search"])

_IMAGE_ID_RE = re.compile(r"^[0-9a-fA-F-]{8,64}$")
_ALLOWED_WIDTHS = {400, 843}


@router.get("", response_model=ArtworkSearchResponse, status_code=status.HTTP_200_OK)
async def search(
    q: str = Query(..., description="Artwork search keyword"),
    page: int = Query(1, ge=1, description="1-indexed page number"),
    limit: int = Query(12, ge=1, le=24, description="Results per page (1-24)"),
    _current_user: User = Depends(get_current_user),
) -> ArtworkSearchResponse:
    return await artic.search_artworks(query=q, page=page, limit=limit)


@router.get("/image/{image_id}", status_code=status.HTTP_200_OK)
async def proxy_artwork_image(
    image_id: str,
    w: int = Query(400, description="IIIF image width (400 or 843)"),
) -> Response:
    if not _IMAGE_ID_RE.match(image_id):
        raise AppError(
            status_code=400,
            code="INVALID_IMAGE_ID",
            message="Invalid artwork image identifier.",
        )

    width = w if w in _ALLOWED_WIDTHS else 400
    upstream_url = f"https://www.artic.edu/iiif/2/{image_id}/full/{width},/0/default.jpg"
    headers = {
        "AIC-User-Agent": settings.aic_user_agent,
        "Accept": "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
    }

    try:
        async with httpx.AsyncClient(timeout=10.0, follow_redirects=True) as client:
            resp = await client.get(upstream_url, headers=headers)
    except httpx.HTTPError as exc:
        raise AppError(
            status_code=502,
            code="UPSTREAM_IMAGE_ERROR",
            message="Could not fetch artwork image.",
        ) from exc

    if resp.status_code != 200:
        raise AppError(
            status_code=502 if resp.status_code >= 500 or resp.status_code == 403 else resp.status_code,
            code="UPSTREAM_IMAGE_ERROR",
            message="Artwork image is unavailable.",
        )

    content_type = resp.headers.get("content-type", "image/jpeg")
    return Response(
        content=resp.content,
        media_type=content_type,
        headers={"Cache-Control": "public, max-age=86400"},
    )
