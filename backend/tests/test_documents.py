def test_document_template_on_person_create(client):
    person = client.post("/api/v1/people", json={"display_name": "Анна Петрова"}).json()

    response = client.get(f"/api/v1/people/{person['id']}/document")
    assert response.status_code == 200
    content = response.json()["content"]
    assert content.startswith("# Анна Петрова")
    assert "## Основная информация" in content
    assert "## Личные заметки" in content


def test_update_document(client):
    person = client.post("/api/v1/people", json={"display_name": "Анна"}).json()

    response = client.put(
        f"/api/v1/people/{person['id']}/document",
        json={"content": "# Анна\n\n## Биография\n\nИз города Москва."},
    )
    assert response.status_code == 200
    assert response.json()["content"].startswith("# Анна")

    response = client.get(f"/api/v1/people/{person['id']}/document")
    assert response.json()["content"] == "# Анна\n\n## Биография\n\nИз города Москва."


def test_document_not_found_for_unknown_person(client):
    response = client.get("/api/v1/people/00000000-0000-0000-0000-000000000000/document")
    assert response.status_code == 404
