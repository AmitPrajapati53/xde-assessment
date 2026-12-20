from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.errors import AppError
from app.models import Board, Pin, User
from app.schemas.pin import PinCreate, PinOut, PinUpdate
from app.services.board_service import get_owned_board


def get_owned_pin(pin_id: int, current_user: User, db: Session) -> Pin:
    pin = db.get(Pin, pin_id)
    if pin is None:
        raise AppError(
            status_code=404,
            code="PIN_NOT_FOUND",
            message="Pin not found.",
        )

    board = db.get(Board, pin.board_id)
    if board is None or board.user_id != current_user.id:
        raise AppError(
            status_code=403,
            code="FORBIDDEN",
            message="You do not have permission to access this pin.",
        )
    return pin


def add_pin_to_board(
    board_id: int,
    payload: PinCreate,
    current_user: User,
    db: Session,
) -> PinOut:
    board = get_owned_board(board_id, current_user, db)

    pin = Pin(
        board_id=board.id,
        external_id=payload.external_id,
        title=payload.title,
        artist=payload.artist,
        image_url=payload.image_url,
        note=payload.note,
    )
    db.add(pin)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise AppError(
            status_code=409,
            code="DUPLICATE_PIN",
            message="This artwork is already pinned to this board.",
        ) from exc

    db.refresh(pin)
    return PinOut.model_validate(pin)


def update_pin_note(
    pin_id: int,
    payload: PinUpdate,
    current_user: User,
    db: Session,
) -> PinOut:
    pin = get_owned_pin(pin_id, current_user, db)
    pin.note = payload.note
    db.commit()
    db.refresh(pin)
    return PinOut.model_validate(pin)


def delete_pin(pin_id: int, current_user: User, db: Session) -> int:
    pin = get_owned_pin(pin_id, current_user, db)
    deleted_id = pin.id
    db.delete(pin)
    db.commit()
    return deleted_id
