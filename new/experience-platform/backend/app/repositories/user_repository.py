from sqlalchemy import select
from sqlalchemy.orm import Session as DbSession

from app.models.batch import Batch
from app.models.user import BatchCoordinator, Role, User, UserRole


class UserRepository:
    def __init__(self, db: DbSession):
        self.db = db

    def list_all(self) -> list[User]:
        return list(self.db.execute(select(User).order_by(User.name)).scalars().all())

    def get(self, user_id: int) -> User | None:
        return self.db.get(User, user_id)

    def get_by_email(self, email: str) -> User | None:
        return self.db.execute(select(User).where(User.email == email)).scalar_one_or_none()

    def role_name(self, user: User) -> str | None:
        return user.user_roles[0].role.name if user.user_roles else None

    def assigned_batches(self, user_id: int) -> list[Batch]:
        stmt = (
            select(Batch)
            .join(BatchCoordinator, BatchCoordinator.batch_id == Batch.id)
            .where(BatchCoordinator.user_id == user_id)
            .order_by(Batch.name)
        )
        return list(self.db.execute(stmt).scalars().all())

    def create(self, *, email: str, name: str, password_hash: str) -> User:
        user = User(email=email, name=name, password_hash=password_hash)
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return user

    def set_role(self, user: User, role_name: str) -> None:
        role = self.db.execute(select(Role).where(Role.name == role_name)).scalar_one_or_none()
        if role is None:
            role = Role(name=role_name)
            self.db.add(role)
            self.db.flush()
        for ur in list(user.user_roles):
            self.db.delete(ur)
        self.db.flush()
        self.db.add(UserRole(user_id=user.id, role_id=role.id))
        self.db.commit()

    def set_assigned_batches(self, user_id: int, batch_ids: list[int]) -> None:
        existing = self.db.execute(
            select(BatchCoordinator).where(BatchCoordinator.user_id == user_id)
        ).scalars().all()
        for row in existing:
            self.db.delete(row)
        self.db.flush()
        for batch_id in batch_ids:
            self.db.add(BatchCoordinator(user_id=user_id, batch_id=batch_id))
        self.db.commit()

    def set_active(self, user: User, is_active: bool) -> None:
        user.is_active = is_active
        self.db.commit()
