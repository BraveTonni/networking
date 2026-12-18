from fastapi import Header, HTTPException

from app.core.config import get_settings


def verify_token(authorization: str | None = Header(default=None)) -> None:
    token = get_settings().api_auth_token
    if not token:
        return
    if not authorization:
        raise HTTPException(status_code=401, detail="Требуется токен доступа")
    scheme, _, value = authorization.partition(" ")
    if scheme.lower() != "bearer" or value != token:
        raise HTTPException(status_code=401, detail="Недействительный токен доступа")
