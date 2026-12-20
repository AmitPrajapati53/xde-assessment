import math

import httpx

from app.config import settings
from app.errors import AppError
from app.schemas.search import ArtworkItemOut, ArtworkSearchResponse, PaginationOut

ARTIC_SEARCH_URL = "https://api.artic.edu/api/v1/artworks/search"
DEFAULT_IIIF_BASE = "https://www.artic.edu/iiif/2"
MAX_SEARCH_RESULTS = 1000
REQUEST_TIMEOUT_SECONDS = 10.0


def _build_iiif_url(iiif_base: str, image_id: str | None, width: int) -> str | None:
    if not image_id:
        return None
    base = iiif_base.rstrip("/")
    return f"{base}/{image_id}/full/{width},/0/default.jpg"


async def search_artworks(
    query: str,
    page: int = 1,
    limit: int = 12,
) -> ArtworkSearchResponse:
    cleaned_query = query.strip()
    if not cleaned_query:
        raise AppError(
            status_code=400,
            code="VALIDATION_ERROR",
            message="Search query cannot be empty.",
        )

    if limit < 1 or limit > 24:
        raise AppError(
            status_code=400,
            code="VALIDATION_ERROR",
            message="Limit must be between 1 and 24.",
        )

    max_allowed_page = MAX_SEARCH_RESULTS // limit
    if page < 1 or page > max_allowed_page:
        raise AppError(
            status_code=400,
            code="PAGINATION_OUT_OF_RANGE",
            message=f"Page must be between 1 and {max_allowed_page} for limit={limit}.",
        )

    params = {
        "q": cleaned_query,
        "fields": "id,title,artist_display,image_id",
        "limit": limit,
        "page": page,
    }
    headers = {"AIC-User-Agent": settings.aic_user_agent}

    try:
        async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT_SECONDS) as client:
            response = await client.get(ARTIC_SEARCH_URL, params=params, headers=headers)
    except httpx.TimeoutException as exc:
        raise AppError(
            status_code=502,
            code="UPSTREAM_TIMEOUT",
            message="The Art Institute of Chicago API timed out. Please try again.",
        ) from exc
    except httpx.HTTPError as exc:
        raise AppError(
            status_code=502,
            code="UPSTREAM_API_ERROR",
            message="Could not reach the Art Institute of Chicago API. Please try again.",
        ) from exc

    if response.status_code != 200:
        raise AppError(
            status_code=502,
            code="UPSTREAM_API_ERROR",
            message="The Art Institute of Chicago API returned an error.",
            details={"upstream_status": response.status_code},
        )

    try:
        payload = response.json()
    except ValueError as exc:
        raise AppError(
            status_code=502,
            code="UPSTREAM_INVALID_RESPONSE",
            message="Received an invalid response from the artwork API.",
        ) from exc

    iiif_base = (payload.get("config") or {}).get("iiif_url") or DEFAULT_IIIF_BASE
    raw_items = payload.get("data") or []
    raw_pagination = payload.get("pagination") or {}

    items: list[ArtworkItemOut] = []
    for item in raw_items:
        item_id = item.get("id")
        if item_id is None:
            continue
        image_id = item.get("image_id")
        title = (item.get("title") or "Untitled").strip() or "Untitled"
        artist = (item.get("artist_display") or "Unknown artist").strip() or "Unknown artist"
        items.append(
            ArtworkItemOut(
                external_id=int(item_id),
                title=title,
                artist=artist,
                image_url=_build_iiif_url(iiif_base, image_id, 400),
                image_url_large=_build_iiif_url(iiif_base, image_id, 843),
            )
        )

    raw_total = int(raw_pagination.get("total") or 0)
    capped_total = min(raw_total, MAX_SEARCH_RESULTS)
    total_pages = min(math.ceil(capped_total / limit), max_allowed_page) if capped_total > 0 else 0

    pagination = PaginationOut(
        page=page,
        limit=limit,
        total=capped_total,
        total_pages=total_pages,
        has_next=page < total_pages,
        has_prev=page > 1 and total_pages > 0,
    )

    return ArtworkSearchResponse(
        query=cleaned_query,
        items=items,
        pagination=pagination,
    )
