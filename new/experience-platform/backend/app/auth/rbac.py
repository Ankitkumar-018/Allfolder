from fastapi import Depends, HTTPException, status

from app.auth.dependencies import CurrentUser, get_current_user

# Role hierarchy, lowest to highest privilege, per docs/system-design.md
# section 18. Permissions accumulate upward: a role can do everything the
# roles below it can.
ROLE_ORDER = [
    "L1 Coordinator",
    "L2 Coordinator",
    "Learning Experience",
    "Curriculum Admin",
    "Superadmin",
]


def _rank(role: str) -> int:
    try:
        return ROLE_ORDER.index(role)
    except ValueError:
        return -1


def require_role(minimum_role: str):
    """FastAPI dependency: allow only users whose role is >= minimum_role
    in ROLE_ORDER. E.g. require_role("L1 Coordinator") lets everyone in;
    require_role("Superadmin") gates to superadmins only.
    """

    def dependency(user: CurrentUser = Depends(get_current_user)) -> CurrentUser:
        if _rank(user.role) < _rank(minimum_role):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Requires role >= {minimum_role}",
            )
        return user

    return dependency


# Remarks/corrections (Create/Correct) require at least L1 Coordinator.
require_contributor = require_role("L1 Coordinator")
# Viewing/managing audit logs, viewing/managing users (role changes, batch
# reassignment, activate/deactivate) requires at least Curriculum Admin.
require_curriculum_admin = require_role("Curriculum Admin")
# Deleting requires Superadmin.
require_admin = require_role("Superadmin")
