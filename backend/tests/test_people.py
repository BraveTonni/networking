from uuid import uuid4

import pytest


def test_create_person(client):
    response = client.post("/api/v1/people", json={"display_name": "Алексей Иванов"})
    assert response.status_code == 201
    data = response.json()
    assert data["display_name"] == "Алексей Иванов"
    assert data["avatar_url"] is None
    assert data["groups"] == []
    assert data["is_self"] is False
    person_id = data["id"]

    document = client.get(f"/api/v1/people/{person_id}/document")
    assert document.status_code == 200
    assert "# Алексей Иванов" in document.json()["content"]
    assert "## Контакты" in document.json()["content"]


def test_create_person_missing_display_name(client):
    response = client.post("/api/v1/people", json={"first_name": "Алексей"})
    assert response.status_code == 422


def test_list_people(client):
    client.post("/api/v1/people", json={"display_name": "Алексей Иванов"})
    client.post("/api/v1/people", json={"display_name": "Мария Смирнова"})
    response = client.get("/api/v1/people")
    assert response.status_code == 200
    assert len(response.json()) == 2


def test_search_people(client):
    client.post("/api/v1/people", json={"display_name": "Алексей Иванов", "field": "Инвестиции"})
    client.post("/api/v1/people", json={"display_name": "Пётр Васильев"})

    response = client.get("/api/v1/people", params={"q": "Алексей"})
    assert len(response.json()) == 1
    assert response.json()[0]["display_name"] == "Алексей Иванов"

    response = client.get("/api/v1/people", params={"q": "Инвестиции"})
    assert len(response.json()) == 1

    response = client.get("/api/v1/people", params={"q": "Неизвестный"})
    assert response.json() == []


def test_get_person_not_found(client):
    response = client.get(f"/api/v1/people/{uuid4()}")
    assert response.status_code == 404


def test_update_person(client):
    create = client.post("/api/v1/people", json={"display_name": "Алексей", "field": "ИТ"})
    person_id = create.json()["id"]

    response = client.patch(
        f"/api/v1/people/{person_id}",
        json={"display_name": "Алексей П.", "phone": "+79990001122"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["display_name"] == "Алексей П."
    assert data["phone"] == "+79990001122"
    assert data["field"] == "ИТ"


def test_delete_person_cascades(client):
    person = client.post("/api/v1/people", json={"display_name": "Алексей"}).json()
    group = client.post("/api/v1/groups", json={"name": "Друзья", "color": "#FF0000"}).json()

    client.patch(f"/api/v1/people/{person['id']}", json={"group_ids": [group["id"]]})
    rel = client.post(
        "/api/v1/relationships",
        json={"from_person_id": person["id"], "to_person_id": person["id"], "kind": "Друзья"},
    )
    assert rel.status_code == 400
    other = client.post("/api/v1/people", json={"display_name": "Борис"}).json()
    client.post(
        "/api/v1/relationships",
        json={"from_person_id": person["id"], "to_person_id": other["id"], "kind": "Друзья"},
    )
    client.post(
        f"/api/v1/people/{person['id']}/interactions",
        json={"kind": "meeting", "occurred_at": "2025-01-01", "summary": "Встреча"},
    )

    response = client.delete(f"/api/v1/people/{person['id']}")
    assert response.status_code == 204

    assert client.get(f"/api/v1/people/{person['id']}").status_code == 404
    relationships = client.get("/api/v1/relationships").json()
    assert all(r["from_person_id"] != person["id"] and r["to_person_id"] != person["id"] for r in relationships)
    other_interactions = client.get(f"/api/v1/people/{other['id']}/interactions").json()
    assert other_interactions == []


def test_avatar_upload_and_reject(client):
    person = client.post("/api/v1/people", json={"display_name": "Алексей"}).json()
    response = client.post(
        f"/api/v1/people/{person['id']}/avatar",
        files={"file": ("avatar.png", b"\x89PNG\r\n\x1a\nfake", "image/png")},
    )
    assert response.status_code == 200
    avatar_url = response.json()["avatar_url"]
    assert avatar_url.startswith("/uploads/")

    fetched = client.get(avatar_url)
    assert fetched.status_code == 200

    bad = client.post(
        f"/api/v1/people/{person['id']}/avatar",
        files={"file": ("notes.txt", b"hello", "text/plain")},
    )
    assert bad.status_code == 400
