from datetime import date

from app.models.batch import Batch
from app.models.host import Host
from app.models.session import Session as SessionModel


def _seed(db_session):
    batch = Batch(name="Batch A")
    host = Host(name="Host One")
    db_session.add_all([batch, host])
    db_session.commit()
    for i, rating in enumerate([5.0, 4.0, 4.5]):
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


def test_list_and_get_batch(client, db_session):
    batch, _ = _seed(db_session)

    list_resp = client.get("/api/batches")
    assert list_resp.status_code == 200
    assert len(list_resp.json()) == 1
    assert list_resp.json()[0]["status"] == "green"

    detail_resp = client.get(f"/api/batches/{batch.id}")
    assert detail_resp.status_code == 200
    detail = detail_resp.json()
    assert detail["sessions"] == 3
    # Ratings 5.0, 4.0, 4.5 -> green (>=4.5): 5.0, 4.5; red (<4.2): 4.0
    assert detail["ragDistribution"]["green"] == 2
    assert detail["ragDistribution"]["red"] == 1


def test_get_batch_not_found(client, db_session):
    resp = client.get("/api/batches/999")
    assert resp.status_code == 404


def test_batch_sessions_endpoint(client, db_session):
    batch, host = _seed(db_session)
    resp = client.get(f"/api/batches/{batch.id}/sessions")
    assert resp.status_code == 200
    sessions = resp.json()
    assert len(sessions) == 3
    assert sessions[0]["hostName"] == host.name
