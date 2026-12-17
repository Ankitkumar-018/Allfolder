from datetime import date, datetime

from app.schemas.base import CamelModel


class SessionRead(CamelModel):
    id: int
    batch_id: int
    batch_name: str | None = None
    host_id: int
    host_name: str | None = None
    session_date: date
    session_number: int
    session_name: str
    duration_minutes: int | None = None
    rating: float
    # Latest user-added Remark of each type, falling back to the ETL-sourced
    # master text if no Remark of that type has been added yet.
    curriculum_remarks: str | None = None
    experience_remarks: str | None = None
    additional_remarks: str | None = None
    created_at: datetime
    updated_at: datetime


class RemarkCreate(CamelModel):
    remark_type: str
    body: str


class RemarkRead(CamelModel):
    id: int
    session_id: int
    user_id: int
    remark_type: str
    body: str
    created_at: datetime


class CorrectionCreate(CamelModel):
    field_name: str
    new_value: str
    reason: str | None = None


class CorrectionRead(CamelModel):
    id: int
    session_id: int
    user_id: int
    field_name: str
    old_value: str | None = None
    new_value: str
    reason: str | None = None
    created_at: datetime
