from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base

# Fixed role set per docs/system-design.md section 18.
ROLE_NAMES = [
    "L1 Coordinator",
    "L2 Coordinator",
    "Learning Experience",
    "Curriculum Admin",
    "Superadmin",
]

# Roles below this rank in ROLE_NAMES only see batches they're explicitly
# assigned to (via BatchCoordinator); at or above it, a user sees every
# batch regardless of assignment.
BATCH_SCOPED_ROLES = {"L1 Coordinator", "L2 Coordinator"}


class Role(Base):
    __tablename__ = "roles"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)

    user_roles: Mapped[list["UserRole"]] = relationship(back_populates="role")


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    # Nullable: accounts are provisioned manually via `python -m app.create_user`
    # (see docs/deployment.md), which always sets this — null only means the
    # row predates that flow or was inserted directly, and login rejects it.
    password_hash: Mapped[str | None] = mapped_column(String(255), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))

    user_roles: Mapped[list["UserRole"]] = relationship(back_populates="user")
    batch_coordinators: Mapped[list["BatchCoordinator"]] = relationship(back_populates="user")


class UserRole(Base):
    __tablename__ = "user_roles"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)
    role_id: Mapped[int] = mapped_column(ForeignKey("roles.id"), nullable=False)

    user: Mapped["User"] = relationship(back_populates="user_roles")
    role: Mapped["Role"] = relationship(back_populates="user_roles")


class BatchCoordinator(Base):
    """Assigns an L1/L2 coordinator to a specific batch. Roles at or above
    Learning Experience implicitly see all batches and don't need rows here.
    """

    __tablename__ = "batch_coordinators"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)
    batch_id: Mapped[int] = mapped_column(ForeignKey("batches.id"), nullable=False)

    user: Mapped["User"] = relationship(back_populates="batch_coordinators")
