from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator


class PinCreate(BaseModel):
    external_id: int = Field(gt=0)
    title: str = Field(min_length=1, max_length=500)
    artist: str = Field(default="Unknown artist", max_length=500)
    image_url: str = Field(default="", max_length=2000)
    note: str = Field(default="", max_length=1000)

    @field_validator("title")
    @classmethod
    def strip_required_title(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Title cannot be empty.")
        return cleaned

    @field_validator("artist")
    @classmethod
    def clean_artist(cls, value: str) -> str:
        cleaned = value.strip()
        return cleaned or "Unknown artist"

    @field_validator("image_url", "note")
    @classmethod
    def strip_optional_text(cls, value: str) -> str:
        return value.strip()


class PinUpdate(BaseModel):
    note: str = Field(default="", max_length=1000)

    @field_validator("note")
    @classmethod
    def strip_note(cls, value: str) -> str:
        return value.strip()


class PinOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    board_id: int
    external_id: int
    title: str
    artist: str
    image_url: str
    note: str
    created_at: datetime
