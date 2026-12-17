from app.schemas.base import CamelModel


class LoginRequest(CamelModel):
    email: str
    password: str


class LoginResponse(CamelModel):
    access_token: str
    user_id: int
    email: str
    name: str
    role: str
