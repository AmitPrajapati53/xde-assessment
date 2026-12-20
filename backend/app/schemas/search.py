from pydantic import BaseModel, Field


class ArtworkItemOut(BaseModel):
    external_id: int
    title: str
    artist: str
    image_url: str | None = None
    image_url_large: str | None = None


class PaginationOut(BaseModel):
    page: int
    limit: int
    total: int
    total_pages: int
    has_next: bool
    has_prev: bool


class ArtworkSearchResponse(BaseModel):
    query: str
    items: list[ArtworkItemOut] = Field(default_factory=list)
    pagination: PaginationOut
