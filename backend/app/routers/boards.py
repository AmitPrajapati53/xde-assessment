from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user
from app.models import User
from app.schemas.board import (
    BoardCreate,
    BoardDetailOut,
    BoardOut,
    BoardSummaryOut,
    BoardUpdate,
    DeleteResponse,
)
from app.schemas.pin import PinCreate, PinOut
from app.services import board_service, pin_service

router = APIRouter(prefix="/boards", tags=["boards"])


@router.get("", response_model=list[BoardSummaryOut], status_code=status.HTTP_200_OK)
def list_boards(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[BoardSummaryOut]:
    return board_service.list_boards(current_user, db)


@router.post("", response_model=BoardSummaryOut, status_code=status.HTTP_201_CREATED)
def create_board(
    payload: BoardCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> BoardSummaryOut:
    return board_service.create_board(payload, current_user, db)


@router.get("/{board_id}", response_model=BoardDetailOut, status_code=status.HTTP_200_OK)
def get_board(
    board_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> BoardDetailOut:
    return board_service.get_board_detail(board_id, current_user, db)


@router.put("/{board_id}", response_model=BoardOut, status_code=status.HTTP_200_OK)
def update_board(
    board_id: int,
    payload: BoardUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> BoardOut:
    return board_service.update_board(board_id, payload, current_user, db)


@router.delete("/{board_id}", response_model=DeleteResponse, status_code=status.HTTP_200_OK)
def delete_board(
    board_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> DeleteResponse:
    deleted_id = board_service.delete_board(board_id, current_user, db)
    return DeleteResponse(deleted=True, id=deleted_id)


@router.post("/{board_id}/pins", response_model=PinOut, status_code=status.HTTP_201_CREATED)
def add_pin(
    board_id: int,
    payload: PinCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PinOut:
    return pin_service.add_pin_to_board(board_id, payload, current_user, db)
