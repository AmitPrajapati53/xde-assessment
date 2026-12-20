from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.errors import AppError
from app.models import Board, Pin, User
from app.schemas.board import (
    BoardCreate,
    BoardDetailOut,
    BoardOut,
    BoardSummaryOut,
    BoardUpdate,
)
from app.schemas.pin import PinOut


def get_owned_board(board_id: int, current_user: User, db: Session) -> Board:
    board = db.get(Board, board_id)
    if board is None:
        raise AppError(
            status_code=404,
            code="BOARD_NOT_FOUND",
            message="Board not found.",
        )
    if board.user_id != current_user.id:
        raise AppError(
            status_code=403,
            code="FORBIDDEN",
            message="You do not have permission to access this board.",
        )
    return board


def list_boards(current_user: User, db: Session) -> list[BoardSummaryOut]:
    boards = list(
        db.scalars(
            select(Board)
            .where(Board.user_id == current_user.id)
            .order_by(Board.created_at.desc(), Board.id.desc())
        ).all()
    )
    if not boards:
        return []

    board_ids = [board.id for board in boards]

    # Single query for pin counts per board
    counts_rows = db.execute(
        select(Pin.board_id, func.count(Pin.id))
        .where(Pin.board_id.in_(board_ids))
        .group_by(Pin.board_id)
    ).all()
    counts_map: dict[int, int] = {board_id: count for board_id, count in counts_rows}

    # Single query for latest non-empty cover image per board
    latest_pin_ids = (
        select(
            Pin.board_id,
            func.max(Pin.id).label("max_pin_id"),
        )
        .where(Pin.board_id.in_(board_ids), Pin.image_url != "")
        .group_by(Pin.board_id)
        .subquery()
    )
    cover_rows = db.execute(
        select(Pin.board_id, Pin.image_url).join(
            latest_pin_ids,
            Pin.id == latest_pin_ids.c.max_pin_id,
        )
    ).all()
    cover_map: dict[int, str] = {board_id: image_url for board_id, image_url in cover_rows}

    return [
        BoardSummaryOut(
            id=board.id,
            title=board.title,
            description=board.description,
            created_at=board.created_at,
            pin_count=counts_map.get(board.id, 0),
            cover_image_url=cover_map.get(board.id, ""),
        )
        for board in boards
    ]


def create_board(payload: BoardCreate, current_user: User, db: Session) -> BoardSummaryOut:
    board = Board(
        user_id=current_user.id,
        title=payload.title,
        description=payload.description,
    )
    db.add(board)
    db.commit()
    db.refresh(board)
    return BoardSummaryOut(
        id=board.id,
        title=board.title,
        description=board.description,
        created_at=board.created_at,
        pin_count=0,
        cover_image_url="",
    )


def get_board_detail(board_id: int, current_user: User, db: Session) -> BoardDetailOut:
    board = get_owned_board(board_id, current_user, db)
    pins = list(
        db.scalars(
            select(Pin)
            .where(Pin.board_id == board.id)
            .order_by(Pin.created_at.desc(), Pin.id.desc())
        ).all()
    )
    return BoardDetailOut(
        id=board.id,
        title=board.title,
        description=board.description,
        created_at=board.created_at,
        pins=[PinOut.model_validate(pin) for pin in pins],
    )


def update_board(
    board_id: int,
    payload: BoardUpdate,
    current_user: User,
    db: Session,
) -> BoardOut:
    board = get_owned_board(board_id, current_user, db)
    board.title = payload.title
    board.description = payload.description
    db.commit()
    db.refresh(board)
    return BoardOut.model_validate(board)


def delete_board(board_id: int, current_user: User, db: Session) -> int:
    board = get_owned_board(board_id, current_user, db)
    deleted_id = board.id
    db.delete(board)
    db.commit()
    return deleted_id
