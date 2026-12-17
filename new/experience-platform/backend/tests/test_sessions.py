from datetime import date

from app.models.batch import Batch
from app.models.host import Host
from app.models.session import Session as SessionModel


def _seed_session(db_session):
    batch = Batch(name="Batch A")
    host = Host(name="Host One")
    db_session.add_all([batch, host])
    db_session.commit()
    session = SessionModel(
        batch_id=batch.id,
        host_id=host.id,
        session_date=date.today(),
        session_number=1,
        rating=4.0,
    )
    db_session.add(session)
    db_session.commit()
    return session


def test_get_session_detail(client, db_session):
    session = _seed_session(db_session)
    resp = client.get(f"/api/sessions/{session.id}")
    assert resp.status_code == 200
    assert resp.json()["rating"] == 4.0


def test_create_remark_writes_audit_log(client, db_session, auth_headers):
    session = _seed_session(db_session)
    resp = client.post(
        f"/api/sessions/{session.id}/remarks",
        json={"body": "Great session overall.", "remarkType": "additional"},
        headers=auth_headers,
    )
    assert resp.status_code == 201
    assert resp.json()["body"] == "Great session overall."

    history = client.get("/api/history")
    actions = [h["action"] for h in history.json()]
    assert "create_remark" in actions


def test_create_correction_stores_old_and_new(client, db_session, auth_headers):
    session = _seed_session(db_session)
    resp = client.post(
        f"/api/sessions/{session.id}/corrections",
        json={"fieldName": "rating", "newValue": "4.5", "reason": "Recount"},
        headers=auth_headers,
    )
    assert resp.status_code == 201
    body = resp.json()
    assert body["oldValue"] == "4.0"
    assert body["newValue"] == "4.5"

    history = client.get("/api/history")
    actions = [h["action"] for h in history.json()]
    assert "create_correction" in actions


def test_rbac_rejects_low_privilege_role(client, db_session, low_priv_auth_headers):
    session = _seed_session(db_session)
    resp = client.post(
        f"/api/sessions/{session.id}/remarks",
        json={"body": "Should be rejected"},
        headers=low_priv_auth_headers,
    )
    assert resp.status_code == 403


def test_remark_requires_auth(client, db_session):
    session = _seed_session(db_session)
    resp = client.post(f"/api/sessions/{session.id}/remarks", json={"body": "No auth"})
    assert resp.status_code == 401
