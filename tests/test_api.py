from fastapi.testclient import TestClient
from app.main import app

def test_health_and_ticket_flow():
    with TestClient(app) as client:
        r = client.get("/health")
        assert r.status_code == 200
        assert r.json()["status"] == "ok"

        res = client.post("/api/tickets", json={
            "subject": "VPN issue",
            "body": "My VPN disconnects every ten minutes",
        })
        assert res.status_code == 200
        data = res.json()
        assert "predicted_queue" in data
        assert "confidence" in data
