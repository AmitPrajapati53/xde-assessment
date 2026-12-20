from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user
from app.models import User
from app.schemas.board import DeleteResponse
from app.schemas.pin import PinOut, PinUpdate
from app.services import pin_service

router = APIRouter(prefix="/pins", tags=["pins"])


@router.patch("/{pin_id}", response_model=PinOut, status_code=status.HTTP_200_OK)
def update_pin(
    pin_id: int,
    payload: PinUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PinOut:
    return pin_service.update_pin_note(pin_id, payload, current_user, db)


@router.delete("/{pin_id}", response_model=DeleteResponse, status_code=status.HTTP_200_OK)
def delete_pin(
    pin_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> DeleteResponse:
    deleted_id = pin_service.delete_pin(pin_id, current_user, db)
    return DeleteResponse(deleted=True, id=deleted_id)
