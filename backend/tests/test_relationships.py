from uuid import uuid4

from sqlalchemy import select

import app.models


def test_create_relationship(client):
    person_a = client.post("/api/v1/people", json={"display_name": "Алексей"}).json()
    person_b = client.post("/api/v1/people", json={"display_name": "Борис"}).json()

    response = client.post(
        "/api/v1/relationships",
        json={
            "from_person_id": person_a["id"],
            "to_person_id": person_b["id"],
            "kind": "Друзья",
            "description": "Познакомились в университете",
        },
    )
    assert response.status_code == 201
    data = response.json()
    assert {data["from_person_id"], data["to_person_id"]} == {person_a["id"], person_b["id"]}
    assert data["kind"] == "Друзья"

    response = client.get("/api/v1/relationships", params={"person_id": person_a["id"]})
    assert response.status_code == 200
    assert len(response.json()) == 1

    response = client.get("/api/v1/relationships", params={"person_id": person_b["id"]})
    assert response.status_code == 200
    assert len(response.json()) == 1


def test_create_relationship_self_loop(client):
    person = client.post("/api/v1/people", json={"display_name": "Алексей"}).json()
    response = client.post(
        "/api/v1/relationships",
        json={"from_person_id": person["id"], "to_person_id": person["id"], "kind": "Друзья"},
    )
    assert response.status_code == 400


def test_duplicate_relationship_normalized(client):
    person_a = client.post("/api/v1/people", json={"display_name": "Алексей"}).json()
    person_b = client.post("/api/v1/people", json={"display_name": "Борис"}).json()

    response = client.post(
        "/api/v1/relationships",
        json={"from_person_id": person_a["id"], "to_person_id": person_b["id"], "kind": "Друзья"},
    )
    assert response.status_code == 201

    response = client.post(
        "/api/v1/relationships",
        json={"from_person_id": person_b["id"], "to_person_id": person_a["id"], "kind": "Коллеги"},
    )
    assert response.status_code == 409

    all_relationships = client.get("/api/v1/relationships").json()
    assert len(all_relationships) == 1
    assert all_relationships[0]["kind"] == "Друзья"


def test_update_and_delete_relationship(client):
    person_a = client.post("/api/v1/people", json={"display_name": "Алексей"}).json()
    person_b = client.post("/api/v1/people", json={"display_name": "Борис"}).json()

    created = client.post(
        "/api/v1/relationships",
        json={"from_person_id": person_a["id"], "to_person_id": person_b["id"], "kind": "Друзья"},
    ).json()

    response = client.patch(
        f"/api/v1/relationships/{created['id']}",
        json={"kind": "Коллеги", "notes": "Совместный проект"},
    )
    assert response.status_code == 200
    assert response.json()["kind"] == "Коллеги"
    assert response.json()["notes"] == "Совместный проект"

    response = client.delete(f"/api/v1/relationships/{created['id']}")
    assert response.status_code == 204
    assert client.get("/api/v1/relationships").json() == []


def test_directed_relationship_direction(client):
    person_a = client.post("/api/v1/people", json={"display_name": "Алексей"}).json()
    person_b = client.post("/api/v1/people", json={"display_name": "Борис"}).json()

    response = client.post(
        "/api/v1/relationships",
        json={
            "from_person_id": person_a["id"],
            "to_person_id": person_b["id"],
            "kind": "Кураторство",
            "is_directed": True,
        },
    )
    assert response.status_code == 201
    assert response.json()["from_person_id"] == person_a["id"]
    assert response.json()["to_person_id"] == person_b["id"]
