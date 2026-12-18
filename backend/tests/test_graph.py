from uuid import uuid4


def test_graph_nodes_and_edges(client):
    person_a = client.post("/api/v1/people", json={"display_name": "Алексей", "field": "ИТ"}).json()
    person_b = client.post("/api/v1/people", json={"display_name": "Борис"}).json()
    person_c = client.post("/api/v1/people", json={"display_name": "Виктор"}).json()
    client.post("/api/v1/people", json={"display_name": "Одинокая"})

    client.post("/api/v1/relationships", json={"from_person_id": person_a["id"], "to_person_id": person_b["id"], "kind": "Друзья"})
    client.post("/api/v1/relationships", json={"from_person_id": person_b["id"], "to_person_id": person_c["id"], "kind": "Коллеги"})

    response = client.get("/api/v1/graph")
    assert response.status_code == 200
    graph = response.json()
    assert len(graph["nodes"]) == 4
    assert len(graph["edges"]) == 2

    node_a = next(n for n in graph["nodes"] if n["id"] == person_a["id"])
    assert node_a["field"] == "ИТ"
    assert node_a["color"] == "#6366f1"

    edge = graph["edges"][0]
    assert edge["kind"] == "Друзья"


def test_save_and_reset_positions(client):
    person_a = client.post("/api/v1/people", json={"display_name": "Алексей"}).json()
    person_b = client.post("/api/v1/people", json={"display_name": "Борис"}).json()

    response = client.put(
        "/api/v1/graph/positions",
        json={
            "positions": [
                {"person_id": person_a["id"], "x": 10.5, "y": 20.5},
                {"person_id": person_b["id"], "x": 100.0, "y": 200.0},
            ]
        },
    )
    assert response.status_code == 204

    graph = client.get("/api/v1/graph").json()
    node_a = next(n for n in graph["nodes"] if n["id"] == person_a["id"])
    assert node_a["x"] == 10.5
    assert node_a["y"] == 20.5

    response = client.delete("/api/v1/graph/positions")
    assert response.status_code == 204
    graph = client.get("/api/v1/graph").json()
    for node in graph["nodes"]:
        assert node["x"] is None and node["y"] is None


def test_find_path(client):
    person_a = client.post("/api/v1/people", json={"display_name": "Алексей"}).json()
    person_b = client.post("/api/v1/people", json={"display_name": "Борис"}).json()
    person_c = client.post("/api/v1/people", json={"display_name": "Виктор"}).json()
    person_d = client.post("/api/v1/people", json={"display_name": "Одинокая"}).json()

    client.post("/api/v1/relationships", json={"from_person_id": person_a["id"], "to_person_id": person_b["id"], "kind": "Друзья"})
    client.post("/api/v1/relationships", json={"from_person_id": person_b["id"], "to_person_id": person_c["id"], "kind": "Коллеги"})

    response = client.get("/api/v1/graph/paths", params={"from": person_a["id"], "to": person_c["id"]})
    assert response.status_code == 200
    path = response.json()
    assert path["found"] is True
    assert path["distance"] == 2
    assert path["people"][0]["id"] == person_a["id"]
    assert path["people"][-1]["id"] == person_c["id"]

    response = client.get("/api/v1/graph/paths", params={"from": person_a["id"], "to": person_d["id"]})
    assert response.status_code == 200
    assert response.json()["found"] is False


def test_find_path_not_found_person(client):
    response = client.get("/api/v1/graph/paths", params={"from": str(uuid4()), "to": str(uuid4())})
    assert response.status_code == 404


def test_isolated_people(client):
    client.post("/api/v1/people", json={"display_name": "Алексей"})
    client.post("/api/v1/people", json={"display_name": "Борис"})
    isolated = client.get("/api/v1/graph/isolated").json()
    assert len(isolated["people"]) == 2

    person_a = client.post("/api/v1/people", json={"display_name": "Виктор"}).json()
    person_b = client.post("/api/v1/people", json={"display_name": "Галина"}).json()
    client.post("/api/v1/relationships", json={"from_person_id": person_a["id"], "to_person_id": person_b["id"], "kind": "Друзья"})

    isolated = client.get("/api/v1/graph/isolated").json()
    assert len(isolated["people"]) == 2
    assert all(p["display_name"] in ("Алексей", "Борис") for p in isolated["people"])
