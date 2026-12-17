from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session as DbSession

from app.database.session import get_db
from app.schemas.dashboard import DashboardSummary
from app.services.aggregation import dashboard_summary
from app.services.cache import cache_get_or_set

router = APIRouter(tags=["dashboard"])


@router.get("/dashboard", response_model=DashboardSummary)
def get_dashboard(db: DbSession = Depends(get_db)) -> DashboardSummary:
    data = cache_get_or_set(
        "dashboard:summary",
        lambda: dashboard_summary(db).model_dump(mode="json", by_alias=True),
    )
    return DashboardSummary.model_validate(data)
