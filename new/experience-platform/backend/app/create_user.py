"""Create or update a user account with a password and role.

There is no self-serve signup — an admin runs this against the target
database to provision each real user by hand. Run with DATABASE_URL
pointed at the target DB (e.g. the Neon production URL):

    DATABASE_URL=<neon connection string> python -m app.create_user \
        --email jane@org.com --name "Jane Doe" --role "Superadmin" --password "..."

Re-running with an existing email updates that user's name/password/role
instead of failing.
"""
import argparse

from app.auth.security import hash_password
from app.database.base import Base
from app.database.session import SessionLocal, engine
from app.models.user import ROLE_NAMES, Role, User, UserRole


def create_user(email: str, name: str, role: str, password: str) -> None:
    if role not in ROLE_NAMES:
        raise SystemExit(f"--role must be one of {ROLE_NAMES}")

    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        email = email.strip().lower()

        role_obj = db.query(Role).filter(Role.name == role).first()
        if role_obj is None:
            role_obj = Role(name=role)
            db.add(role_obj)
            db.commit()

        user = db.query(User).filter(User.email == email).first()
        if user is None:
            user = User(email=email, name=name, password_hash=hash_password(password))
            db.add(user)
            db.commit()
            print(f"Created user {email} ({role}).")
        else:
            user.name = name
            user.password_hash = hash_password(password)
            db.commit()
            print(f"Updated user {email} ({role}).")

        already_has_role = (
            db.query(UserRole)
            .filter(UserRole.user_id == user.id, UserRole.role_id == role_obj.id)
            .first()
        )
        if not already_has_role:
            db.add(UserRole(user_id=user.id, role_id=role_obj.id))
            db.commit()
    finally:
        db.close()


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--email", required=True)
    parser.add_argument("--name", required=True)
    parser.add_argument("--role", required=True, choices=ROLE_NAMES)
    parser.add_argument("--password", required=True)
    args = parser.parse_args()
    create_user(args.email, args.name, args.role, args.password)


if __name__ == "__main__":
    main()
