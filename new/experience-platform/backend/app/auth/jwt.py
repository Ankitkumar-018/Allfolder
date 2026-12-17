from datetime import datetime, timedelta, timezone

from jose import JWTError, jwt

from app.config import settings

ALGORITHM = "HS256"
DEFAULT_EXPIRES_MINUTES = 60 * 24 * 30  # 30 days; users sign in rarely, sessions are long-lived


class TokenError(Exception):
    pass


def create_token(user_id: int, email: str, name: str, role: str, expires_minutes: int = DEFAULT_EXPIRES_MINUTES) -> str:
    """Issues the token returned by POST /api/auth/login.

    This is the single source of truth for tokens this API accepts: the
    frontend's NextAuth Credentials provider calls /api/auth/login, gets
    this token back, and forwards it unchanged as `Authorization: Bearer
    <token>` on subsequent API calls — see frontend/src/lib/auth.ts.
    """
    payload = {
        "sub": str(user_id),
        "userId": user_id,
        "email": email,
        "name": name,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(minutes=expires_minutes),
    }
    return jwt.encode(payload, settings.nextauth_secret, algorithm=ALGORITHM)


def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, settings.nextauth_secret, algorithms=[ALGORITHM])
    except JWTError as exc:
        raise TokenError(str(exc)) from exc
