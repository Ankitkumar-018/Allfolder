from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session as DbSession

from app.auth.dependencies import CurrentUser
from app.auth.rbac import require_curriculum_admin
from app.auth.security import hash_password
from app.database.session import get_db
from app.models.user import BATCH_SCOPED_ROLES, ROLE_NAMES
from app.repositories.audit_log_repository import AuditLogRepository
from app.repositories.user_repository import UserRepository
from app.schemas.user import (
    BatchRef,
    CreateUserRequest,
    UpdateBatchesRequest,
    UpdateRoleRequest,
    UpdateStatusRequest,
    UserRead,
)

router = APIRouter(tags=["users"])


def _to_user_read(db: DbSession, user) -> UserRead:
    repo = UserRepository(db)
    role = repo.role_name(user) or ROLE_NAMES[0]
    assigned = repo.assigned_batches(user.id) if role in BATCH_SCOPED_ROLES else []
    return UserRead(
        id=user.id,
        email=user.email,
        name=user.name,
        role=role,
        is_active=user.is_active,
        assigned_batches=[BatchRef(id=b.id, name=b.name) for b in assigned],
    )


@router.get("/users", response_model=list[UserRead])
def list_users(
    db: DbSession = Depends(get_db),
    _: CurrentUser = Depends(require_curriculum_admin),
) -> list[UserRead]:
    return [_to_user_read(db, u) for u in UserRepository(db).list_all()]


@router.post("/users", response_model=UserRead, status_code=201)
def create_user(
    payload: CreateUserRequest,
    db: DbSession = Depends(get_db),
    current: CurrentUser = Depends(require_curriculum_admin),
) -> UserRead:
    if payload.role not in ROLE_NAMES:
        raise HTTPException(status_code=400, detail=f"role must be one of {ROLE_NAMES}")
    if len(payload.password) < 8:
        raise HTTPException(status_code=400, detail="password must be at least 8 characters")

    repo = UserRepository(db)
    email = payload.email.strip().lower()
    if repo.get_by_email(email) is not None:
        raise HTTPException(status_code=409, detail="A user with this email already exists")

    user = repo.create(email=email, name=payload.name.strip(), password_hash=hash_password(payload.password))
    repo.set_role(user, payload.role)

    AuditLogRepository(db).create(
        user_id=current.user_id,
        action="create_user",
        entity_type="user",
        entity_id=user.id,
        details={"target_name": user.name, "role": payload.role},
    )
    return _to_user_read(db, user)


@router.patch("/users/{user_id}/role", response_model=UserRead)
def update_role(
    user_id: int,
    payload: UpdateRoleRequest,
    db: DbSession = Depends(get_db),
    current: CurrentUser = Depends(require_curriculum_admin),
) -> UserRead:
    if payload.role not in ROLE_NAMES:
        raise HTTPException(status_code=400, detail=f"role must be one of {ROLE_NAMES}")
    repo = UserRepository(db)
    user = repo.get(user_id)
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")

    old_role = repo.role_name(user)
    repo.set_role(user, payload.role)
    AuditLogRepository(db).create(
        user_id=current.user_id,
        action="change_role",
        entity_type="user",
        entity_id=user_id,
        details={"old": old_role, "new": payload.role, "target_name": user.name},
    )
    return _to_user_read(db, user)


@router.put("/users/{user_id}/batches", response_model=UserRead)
def update_batches(
    user_id: int,
    payload: UpdateBatchesRequest,
    db: DbSession = Depends(get_db),
    current: CurrentUser = Depends(require_curriculum_admin),
) -> UserRead:
    repo = UserRepository(db)
    user = repo.get(user_id)
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")

    old_batches = [b.name for b in repo.assigned_batches(user_id)]
    repo.set_assigned_batches(user_id, payload.batch_ids)
    AuditLogRepository(db).create(
        user_id=current.user_id,
        action="reassign_batches",
        entity_type="user",
        entity_id=user_id,
        details={"old": old_batches, "new_batch_ids": payload.batch_ids, "target_name": user.name},
    )
    return _to_user_read(db, user)


@router.patch("/users/{user_id}/status", response_model=UserRead)
def update_status(
    user_id: int,
    payload: UpdateStatusRequest,
    db: DbSession = Depends(get_db),
    current: CurrentUser = Depends(require_curriculum_admin),
) -> UserRead:
    repo = UserRepository(db)
    user = repo.get(user_id)
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")

    repo.set_active(user, payload.is_active)
    AuditLogRepository(db).create(
        user_id=current.user_id,
        action="deactivate_user" if not payload.is_active else "reactivate_user",
        entity_type="user",
        entity_id=user_id,
        details={"target_name": user.name},
    )
    return _to_user_read(db, user)
