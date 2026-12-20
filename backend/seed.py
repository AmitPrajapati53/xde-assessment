"""Idempotent demo seed script for Mood Board.

Run from backend/:
    python seed.py
"""

from sqlalchemy import select

from app.database import Base, SessionLocal, engine
from app.models import Board, Pin, User
from app.security import hash_password

DEMO_EMAIL = "demo@moodboard.dev"
DEMO_PASSWORD = "DemoPassword123!"

SEED_BOARDS = [
    {
        "title": "Impressionist Light",
        "description": "Color, brushwork, and atmospheric light studies.",
        "pins": [
            {
                "external_id": 27992,
                "title": "A Sunday on La Grande Jatte — 1884",
                "artist": "Georges Seurat (French, 1859–1891)",
                "image_url": "https://www.artic.edu/iiif/2/2d484387-2509-5e8e-2c43-22f9981972eb/full/843,/0/default.jpg",
                "note": "Pointillist color vibration and sunlit park shadows.",
            },
            {
                "external_id": 16568,
                "title": "Water Lilies",
                "artist": "Claude Monet (French, 1840–1926)",
                "image_url": "https://www.artic.edu/iiif/2/3c27b499-af56-f0d5-93b5-a7f2f1ad5813/full/843,/0/default.jpg",
                "note": "Soft lavender and teal reflections for palette inspiration.",
            },
        ],
    },
    {
        "title": "Quiet Interiors & Night Scenes",
        "description": "Moody lighting, framing, and architectural atmosphere.",
        "pins": [
            {
                "external_id": 28560,
                "title": "The Bedroom",
                "artist": "Vincent van Gogh (Dutch, 1853–1890)",
                "image_url": "https://www.artic.edu/iiif/2/6644829f-f292-c5c4-a73c-0356a6fdbf0d/full/843,/0/default.jpg",
                "note": "Warm ochre wood tones contrasted against cool cobalt walls.",
            },
            {
                "external_id": 111628,
                "title": "Nighthawks",
                "artist": "Edward Hopper (American, 1882–1967)",
                "image_url": "https://www.artic.edu/iiif/2/831a05de-d3f6-f4fa-a460-23008dd58dda/full/843,/0/default.jpg",
                "note": "Dramatic fluorescent interior glow against dark street corners.",
            },
        ],
    },
]


def seed() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        user = db.scalar(select(User).where(User.email == DEMO_EMAIL))
        if user is None:
            user = User(
                email=DEMO_EMAIL,
                password_hash=hash_password(DEMO_PASSWORD),
            )
            db.add(user)
            db.commit()
            db.refresh(user)
            print(f"Created demo user: {DEMO_EMAIL}")
        else:
            print(f"Demo user already exists: {DEMO_EMAIL}")

        for board_data in SEED_BOARDS:
            board = db.scalar(
                select(Board).where(
                    Board.user_id == user.id,
                    Board.title == board_data["title"],
                )
            )
            if board is None:
                board = Board(
                    user_id=user.id,
                    title=board_data["title"],
                    description=board_data["description"],
                )
                db.add(board)
                db.commit()
                db.refresh(board)
                print(f"Created board: {board.title}")
            else:
                print(f"Board already exists: {board.title}")

            for pin_data in board_data["pins"]:
                existing_pin = db.scalar(
                    select(Pin).where(
                        Pin.board_id == board.id,
                        Pin.external_id == pin_data["external_id"],
                    )
                )
                if existing_pin is None:
                    pin = Pin(board_id=board.id, **pin_data)
                    db.add(pin)
                    db.commit()
                    print(f"  Added pin: {pin_data['title']}")
                else:
                    print(f"  Pin already exists: {pin_data['title']}")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
