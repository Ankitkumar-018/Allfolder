from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session as DbSession

from app.auth.jwt import create_token
from app.auth.rbac import ROLE_ORDER
from app.auth.security import verify_password
from app.database.session import get_db
from app.models.user import User
from app.schemas.auth import LoginRequest, LoginResponse

router = APIRouter(tags=["auth"])


def _highest_role(role_names: list[str]) -> str:
    ranked = [r for r in role_names if r in ROLE_ORDER]
    if not ranked:
        return ROLE_ORDER[0]
    return max(ranked, key=ROLE_ORDER.index)


@router.post("/auth/login", response_model=LoginResponse)
def login(payload: LoginRequest, db: DbSession = Depends(get_db)) -> LoginResponse:
    email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == email).first()

    if user is None or not user.password_hash or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    role = _highest_role([ur.role.name for ur in user.user_roles])
    token = create_token(user.id, user.email, user.name, role)

    return LoginResponse(access_token=token, user_id=user.id, email=user.email, name=user.name, role=role)
