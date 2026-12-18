def test_unauthenticated_when_token_configured(client, monkeypatch):
    from app.core.config import get_settings

    settings = get_settings()
    monkeypatch.setattr(settings, "api_auth_token", "secret-token")

    response = client.get("/api/v1/people")
    assert response.status_code == 401

    response = client.post("/api/v1/people", json={"display_name": "Алексей"})
    assert response.status_code == 401

    response = client.get("/api/v1/people", headers={"Authorization": "Bearer secret-token"})
    assert response.status_code == 200

    response = client.get("/api/v1/people", headers={"Authorization": "Bearer wrong-token"})
    assert response.status_code == 401


def test_health(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
