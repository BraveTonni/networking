from uuid import uuid4


def test_create_and_list_interactions(client):
    person = client.post("/api/v1/people", json={"display_name": "Алексей"}).json()

    first = client.post(
        f"/api/v1/people/{person['id']}/interactions",
        json={"kind": "call", "occurred_at": "2025-01-10", "summary": "Звонок", "notes": "Кратко"},
    )
    assert first.status_code == 201

    second = client.post(
        f"/api/v1/people/{person['id']}/interactions",
        json={"kind": "meeting", "occurred_at": "2025-02-01", "summary": "Встреча"},
    )
    assert second.status_code == 201

    response = client.get(f"/api/v1/people/{person['id']}/interactions")
    assert response.status_code == 200
    items = response.json()
    assert len(items) == 2
    assert items[0]["summary"] == "Встреча"
    assert items[1]["summary"] == "Звонок"

    detail = client.get(f"/api/v1/people/{person['id']}").json()
    assert detail["last_interaction"]["summary"] == "Встреча"


def test_update_and_delete_interaction(client):
    person = client.post("/api/v1/people", json={"display_name": "Алексей"}).json()
    created = client.post(
        f"/api/v1/people/{person['id']}/interactions",
        json={"kind": "chat", "occurred_at": "2025-03-01", "summary": "Переписка"},
    ).json()

    response = client.patch(
        f"/api/v1/interactions/{created['id']}",
        json={"summary": "Долгая переписка", "notes": "в Telegram"},
    )
    assert response.status_code == 200
    assert response.json()["summary"] == "Долгая переписка"

    response = client.delete(f"/api/v1/interactions/{created['id']}")
    assert response.status_code == 204
    assert client.get(f"/api/v1/people/{person['id']}/interactions").json() == []


def test_invalid_interaction_kind(client):
    person = client.post("/api/v1/people", json={"display_name": "Алексей"}).json()
    response = client.post(
        f"/api/v1/people/{person['id']}/interactions",
        json={"kind": "party", "occurred_at": "2025-03-01", "summary": "Вечеринка"},
    )
    assert response.status_code == 422
