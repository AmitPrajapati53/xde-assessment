from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.errors import AppError
from app.models import User
from app.security import decode_access_token

bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise AppError(
            status_code=401,
            code="UNAUTHORIZED",
            message="Authentication credentials were not provided.",
        )

    payload = decode_access_token(credentials.credentials)
    sub = payload.get("sub")
    if sub is None or not str(sub).isdigit():
        raise AppError(
            status_code=401,
            code="INVALID_TOKEN",
            message="Invalid authentication token payload.",
        )

    user = db.get(User, int(sub))
    if user is None:
        raise AppError(
            status_code=401,
            code="UNAUTHORIZED",
            message="User account no longer exists.",
        )

    return user
