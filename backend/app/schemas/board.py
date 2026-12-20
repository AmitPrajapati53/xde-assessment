from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.pin import PinOut


class BoardCreate(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    description: str = Field(default="", max_length=2000)

    @field_validator("title")
    @classmethod
    def strip_required_title(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Board title cannot be empty.")
        return cleaned

    @field_validator("description")
    @classmethod
    def strip_description(cls, value: str) -> str:
        return value.strip()


class BoardUpdate(BoardCreate):
    pass


class BoardOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str
    created_at: datetime


class BoardSummaryOut(BoardOut):
    pin_count: int = 0
    cover_image_url: str = ""


class BoardDetailOut(BoardOut):
    pins: list[PinOut] = Field(default_factory=list)


class DeleteResponse(BaseModel):
    deleted: bool = True
    id: int
