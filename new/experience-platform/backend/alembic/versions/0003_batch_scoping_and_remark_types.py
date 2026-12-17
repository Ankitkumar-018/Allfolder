"""users.is_active, remarks.remark_type, batch_coordinators, sessions.session_name

Revision ID: 0003
Revises: 0002
Create Date: 2026-09-22

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0003"
down_revision: Union[str, None] = "0002"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("users", sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()))

    op.add_column(
        "remarks", sa.Column("remark_type", sa.String(32), nullable=False, server_default="additional")
    )

    op.add_column("sessions", sa.Column("session_name", sa.String(500), nullable=False, server_default=""))

    op.create_table(
        "batch_coordinators",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("user_id", sa.Integer, sa.ForeignKey("users.id"), nullable=False),
        sa.Column("batch_id", sa.Integer, sa.ForeignKey("batches.id"), nullable=False),
    )


def downgrade() -> None:
    op.drop_table("batch_coordinators")
    op.drop_column("sessions", "session_name")
    op.drop_column("remarks", "remark_type")
    op.drop_column("users", "is_active")
