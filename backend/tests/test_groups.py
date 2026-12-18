from uuid import uuid4


def test_create_and_list_groups(client):
    response = client.post("/api/v1/groups", json={"name": "Друзья", "color": "#FF0000"})
    assert response.status_code == 201
    assert response.json()["color"] == "#FF0000"

    response = client.get("/api/v1/groups")
    assert response.status_code == 200
    assert len(response.json()) == 1


def test_duplicate_group_name(client):
    client.post("/api/v1/groups", json={"name": "Друзья", "color": "#FF0000"})
    response = client.post("/api/v1/groups", json={"name": "Друзья", "color": "#00FF00"})
    assert response.status_code == 409


def test_invalid_group_color(client):
    response = client.post("/api/v1/groups", json={"name": "Друзья", "color": "red"})
    assert response.status_code == 422


def test_update_group(client):
    group = client.post("/api/v1/groups", json={"name": "Друзья", "color": "#FF0000"}).json()

    response = client.patch(f"/api/v1/groups/{group['id']}", json={"name": "Близкие", "color": "#00FF00"})
    assert response.status_code == 200
    assert response.json()["name"] == "Близкие"
    assert response.json()["color"] == "#00FF00"


def test_delete_group_removes_membership(client):
    person = client.post("/api/v1/people", json={"display_name": "Алексей"}).json()
    group = client.post("/api/v1/groups", json={"name": "Клиенты", "color": "#00FF00"}).json()

    client.patch(f"/api/v1/people/{person['id']}", json={"group_ids": [group["id"]]})
    assert len(client.get(f"/api/v1/people/{person['id']}").json()["groups"]) == 1

    client.delete(f"/api/v1/groups/{group['id']}")
    client.patch(f"/api/v1/people/{person['id']}", json={"summary": person.get("summary")})  # истечь объекту в сессии
    people = client.get("/api/v1/people", params={"q": person["display_name"]}).json()
    assert len(people) == 1
    assert people[0]["groups"] == []
    groups = client.get("/api/v1/groups").json()
    assert all(g["id"] != group["id"] for g in groups)


def test_get_group_not_found(client):
    response = client.patch(f"/api/v1/groups/{uuid4()}", json={"name": "Новое"})
    assert response.status_code == 404
