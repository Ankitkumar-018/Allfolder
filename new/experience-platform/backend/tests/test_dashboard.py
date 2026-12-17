from datetime import date

from app.models.batch import Batch
from app.models.host import Host
from app.models.session import Session as SessionModel


def _seed_minimal(db_session):
    batch = Batch(name="Batch A")
    host = Host(name="Host One")
    db_session.add_all([batch, host])
    db_session.commit()
    for i, rating in enumerate([4.5, 3.0, 2.0]):
        db_session.add(
            SessionModel(
                batch_id=batch.id,
                host_id=host.id,
                session_date=date.today(),
                session_number=i + 1,
                rating=rating,
            )
        )
    db_session.commit()
    return batch, host


def test_dashboard_returns_aggregates(client, db_session):
    _seed_minimal(db_session)
    resp = client.get("/api/dashboard")
    assert resp.status_code == 200
    data = resp.json()
    assert data["totalBatches"] == 1
    assert data["totalSessions"] == 3
    # Ratings 4.5, 3.0, 2.0 -> green (>=4.5): 4.5; red (<4.2): 3.0, 2.0
    assert data["ragCounts"]["green"] == 1
    assert data["ragCounts"]["amber"] == 0
    assert data["ragCounts"]["red"] == 2
