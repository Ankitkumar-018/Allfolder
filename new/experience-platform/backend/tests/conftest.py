import os

os.environ.setdefault("DATABASE_URL", "sqlite:///./test.db")
os.environ.setdefault("NEXTAUTH_SECRET", "test-secret")

import pytest
from fastapi.testclient import TestClient
from jose import jwt
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database.base import Base
from app.database.session import get_db
from app.main import app
from app.models import *  # noqa: F401,F403

TEST_ENGINE = create_engine(
    "sqlite:///:memory:",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=TEST_ENGINE)


@pytest.fixture()
def db_session():
    Base.metadata.create_all(bind=TEST_ENGINE)
    session = TestSessionLocal()
    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=TEST_ENGINE)


@pytest.fixture()
def client(db_session):
    def _override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = _override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


def make_token(role: str = "Superadmin", user_id: int = 1, email: str = "test@example.com") -> str:
    return jwt.encode(
        {"email": email, "name": "Test User", "role": role, "userId": user_id},
        os.environ["NEXTAUTH_SECRET"],
        algorithm="HS256",
    )


@pytest.fixture()
def auth_headers():
    return {"Authorization": f"Bearer {make_token()}"}


@pytest.fixture()
def low_priv_auth_headers():
    # "Guest" is not in ROLE_ORDER, so require_role ranks it below every
    # real role (including L1 Coordinator, the lowest defined role) -
    # this is what exercises the RBAC rejection path in tests.
    return {"Authorization": f"Bearer {make_token(role='Guest')}"}
