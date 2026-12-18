def test_search_people_and_groups(client):
    client.post("/api/v1/people", json={"display_name": "Алексей Иванов", "email": "alex@example.com"})
    client.post("/api/v1/groups", json={"name": "Инвесторы", "color": "#F59E0B"})

    response = client.get("/api/v1/search", params={"q": "Алексей"})
    assert response.status_code == 200
    result = response.json()
    assert len(result["people"]) == 1
    assert result["people"][0]["email"] == "alex@example.com"
    assert result["groups"] == []
    assert len(result["documents"]) == 1
    assert result["documents"][0]["person_name"] == "Алексей Иванов"

    response = client.get("/api/v1/search", params={"q": "Инвесторы"})
    assert response.status_code == 200
    result = response.json()
    assert result["people"] == []
    assert len(result["groups"]) == 1
    assert result["groups"][0]["name"] == "Инвесторы"


def test_search_document_content(client):
    person = client.post("/api/v1/people", json={"display_name": "Анна"}).json()
    client.put(
        f"/api/v1/people/{person['id']}/document",
        json={"content": "Заметки о проекте Альфа и встречах."},
    )

    response = client.get("/api/v1/search", params={"q": "Альфа"})
    assert response.status_code == 200
    result = response.json()
    assert len(result["documents"]) == 1
    assert result["documents"][0]["person_id"] == person["id"]
    assert "Альфа" in result["documents"][0]["excerpt"]
