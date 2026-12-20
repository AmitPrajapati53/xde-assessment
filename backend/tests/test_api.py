import os
import tempfile
from unittest.mock import AsyncMock, patch

import httpx
import pytest
from fastapi.testclient import TestClient

# Point tests to an isolated temporary SQLite database before importing app
_TEST_DB_PATH = os.path.join(tempfile.gettempdir(), "moodboard_pytest.db")
os.environ["DATABASE_URL"] = f"sqlite:///{_TEST_DB_PATH}"
os.environ["JWT_SECRET"] = "pytest-secret-key-at-least-32-characters-long"

from app.database import Base, engine  # noqa: E402
from app.main import app  # noqa: E402


@pytest.fixture(autouse=True)
def reset_database():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield


@pytest.fixture()
def client():
    with TestClient(app) as test_client:
        yield test_client


def _register_and_login(client: TestClient, email: str, password: str = "password123") -> dict[str, str]:
    reg = client.post("/auth/register", json={"email": email, "password": password})
    assert reg.status_code == 201
    assert "token" not in reg.json()

    login = client.post("/auth/login", json={"email": email, "password": password})
    assert login.status_code == 200
    token = login.json()["token"]
    return {"Authorization": f"Bearer {token}"}


def test_health(client: TestClient):
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}


def test_auth_register_login_and_me(client: TestClient):
    reg = client.post(
        "/auth/register",
        json={"email": "Alice@Example.com", "password": "password123"},
    )
    assert reg.status_code == 201
    assert reg.json()["email"] == "alice@example.com"
    assert "token" not in reg.json()

    dup = client.post(
        "/auth/register",
        json={"email": "ALICE@example.com", "password": "password123"},
    )
    assert dup.status_code == 409
    assert dup.json()["error"]["code"] == "EMAIL_ALREADY_EXISTS"

    bad_login = client.post(
        "/auth/login",
        json={"email": "alice@example.com", "password": "wrong"},
    )
    assert bad_login.status_code == 401
    assert bad_login.json()["error"]["code"] == "INVALID_CREDENTIALS"

    good_login = client.post(
        "/auth/login",
        json={"email": "alice@example.com", "password": "password123"},
    )
    assert good_login.status_code == 200
    token = good_login.json()["token"]

    assert client.get("/auth/me").status_code == 401
    me = client.get("/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["email"] == "alice@example.com"


def test_boards_pins_crud_and_authorization(client: TestClient):
    headers_a = _register_and_login(client, "usera@example.com")
    headers_b = _register_and_login(client, "userb@example.com")

    # Create board
    board_res = client.post(
        "/boards",
        headers=headers_a,
        json={"title": "Impressionism", "description": "Light & color"},
    )
    assert board_res.status_code == 201
    board_id = board_res.json()["id"]

    # Pin artwork
    pin_payload = {
        "external_id": 27992,
        "title": "A Sunday on La Grande Jatte",
        "artist": "Georges Seurat",
        "image_url": "https://www.artic.edu/iiif/2/abc/full/400,/0/default.jpg",
        "note": "Initial note",
    }
    pin_res = client.post(f"/boards/{board_id}/pins", headers=headers_a, json=pin_payload)
    assert pin_res.status_code == 201
    pin_id = pin_res.json()["id"]

    # Duplicate pin on same board -> 409
    dup_pin = client.post(f"/boards/{board_id}/pins", headers=headers_a, json=pin_payload)
    assert dup_pin.status_code == 409
    assert dup_pin.json()["error"]["code"] == "DUPLICATE_PIN"

    # Cross-user isolation -> 403
    assert client.get("/boards", headers=headers_b).json() == []
    assert client.get(f"/boards/{board_id}", headers=headers_b).status_code == 403
    assert (
        client.put(f"/boards/{board_id}", headers=headers_b, json={"title": "Hack"}).status_code
        == 403
    )
    assert client.delete(f"/boards/{board_id}", headers=headers_b).status_code == 403
    assert (
        client.patch(f"/pins/{pin_id}", headers=headers_b, json={"note": "Hack"}).status_code
        == 403
    )
    assert client.delete(f"/pins/{pin_id}", headers=headers_b).status_code == 403

    # Update pin note & board
    patched = client.patch(f"/pins/{pin_id}", headers=headers_a, json={"note": "Updated note"})
    assert patched.status_code == 200
    assert patched.json()["note"] == "Updated note"

    updated_board = client.put(
        f"/boards/{board_id}",
        headers=headers_a,
        json={"title": "Renamed Board", "description": "Updated"},
    )
    assert updated_board.status_code == 200
    assert updated_board.json()["title"] == "Renamed Board"

    # Delete board cascades to pins
    deleted = client.delete(f"/boards/{board_id}", headers=headers_a)
    assert deleted.status_code == 200
    assert client.get(f"/boards/{board_id}", headers=headers_a).status_code == 404
    assert client.patch(f"/pins/{pin_id}", headers=headers_a, json={"note": "x"}).status_code == 404


def test_search_proxy(client: TestClient):
    headers = _register_and_login(client, "searcher@example.com")

    assert client.get("/search?q=%20%20", headers=headers).status_code == 400
    assert client.get("/search?q=cats&page=84&limit=12", headers=headers).status_code == 400

    mock_http = AsyncMock()
    mock_http.get = AsyncMock(
        return_value=httpx.Response(
            200,
            json={
                "config": {"iiif_url": "https://www.artic.edu/iiif/2"},
                "pagination": {"total": 25},
                "data": [
                    {
                        "id": 16568,
                        "title": "Water Lilies",
                        "artist_display": "Claude Monet",
                        "image_id": "3c27b499-af56-f0d5-93b5-a7f2f1ad5813",
                    }
                ],
            },
        )
    )
    mock_http.__aenter__ = AsyncMock(return_value=mock_http)
    mock_http.__aexit__ = AsyncMock(return_value=None)

    with patch("app.services.artic.httpx.AsyncClient", return_value=mock_http):
        res = client.get("/search?q=monet&page=1&limit=12", headers=headers)
        assert res.status_code == 200
        body = res.json()
        assert body["items"][0]["external_id"] == 16568
        assert (
            body["items"][0]["image_url"]
            == "https://www.artic.edu/iiif/2/3c27b499-af56-f0d5-93b5-a7f2f1ad5813/full/400,/0/default.jpg"
        )
        assert body["pagination"]["total_pages"] == 3
