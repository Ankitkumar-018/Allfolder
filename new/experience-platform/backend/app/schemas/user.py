from app.schemas.base import CamelModel


class BatchRef(CamelModel):
    id: int
    name: str


class UserRead(CamelModel):
    id: int
    email: str
    name: str
    role: str
    is_active: bool
    # Empty for roles that implicitly see all batches (Learning Experience
    # and above) — the frontend shows "All batches" for those instead.
    assigned_batches: list[BatchRef]


class CreateUserRequest(CamelModel):
    email: str
    name: str
    role: str
    password: str


class UpdateRoleRequest(CamelModel):
    role: str


class UpdateBatchesRequest(CamelModel):
    batch_ids: list[int]


class UpdateStatusRequest(CamelModel):
    is_active: bool
