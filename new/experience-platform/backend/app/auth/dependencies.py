from dataclasses import dataclass

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.auth.jwt import TokenError, decode_token

_bearer = HTTPBearer(auto_error=False)


@dataclass
class CurrentUser:
    email: str
    name: str
    role: str
    user_id: int | None = None


async def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(_bearer),
) -> CurrentUser:
    if credentials is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing bearer token")
    try:
        payload = decode_token(credentials.credentials)
    except TokenError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token") from exc

    return CurrentUser(
        email=payload.get("email", ""),
        name=payload.get("name", ""),
        role=payload.get("role", "L1 Coordinator"),
        user_id=payload.get("userId"),
    )
