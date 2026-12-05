import sqlite3

import pytest
from fastapi.testclient import TestClient

from api import main as arcade


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setattr(arcade, "DATABASE_URL", None)
    monkeypatch.setattr(arcade, "DATABASE_PATH", tmp_path / "arcade.sqlite")
    with TestClient(arcade.app) as test_client:
        yield test_client


def begin(client, *, game_id="tic-tac-toe", player_name="Pixel Player"):
    response = client.post("/api/sessions", json={"game_id": game_id, "player_name": player_name})
    assert response.status_code == 201
    return response.json()["session_id"]


def test_catalog_has_fifteen_games(client):
    response = client.get("/api/games")
    assert response.status_code == 200
    assert len(response.json()) == 15


def test_score_requires_a_matching_play_session_and_is_one_time(client):
    session_id = begin(client)
    payload = {
        "session_id": session_id,
        "player_name": "Pixel Player",
        "game_id": "tic-tac-toe",
        "score": 1_000,
    }

    saved = client.post("/api/scores", json=payload)
    assert saved.status_code == 201
    assert saved.json()["score"] == 1_000
    assert client.get("/api/leaderboard?game_id=tic-tac-toe").json()[0]["player_name"] == "Pixel Player"
    assert client.post("/api/scores", json=payload).status_code == 409


def test_session_rejects_name_game_and_score_mismatches(client):
    session_id = begin(client)
    wrong_name = client.post("/api/scores", json={
        "session_id": session_id,
        "player_name": "Someone Else",
        "game_id": "tic-tac-toe",
        "score": 100,
    })
    assert wrong_name.status_code == 409

    wrong_game = client.post("/api/scores", json={
        "session_id": session_id,
        "player_name": "Pixel Player",
        "game_id": "memory-match",
        "score": 100,
    })
    assert wrong_game.status_code == 409

    over_limit = client.post("/api/scores", json={
        "session_id": session_id,
        "player_name": "Pixel Player",
        "game_id": "tic-tac-toe",
        "score": 1_001,
    })
    assert over_limit.status_code == 422

    # Rejected requests leave the session available for one legitimate result.
    valid = client.post("/api/scores", json={
        "session_id": session_id,
        "player_name": "Pixel Player",
        "game_id": "tic-tac-toe",
        "score": 300,
    })
    assert valid.status_code == 201


def test_unknown_game_cannot_start_a_session(client):
    response = client.post("/api/sessions", json={"player_name": "Player", "game_id": "not-a-game"})
    assert response.status_code == 404


def test_v1_scores_survive_session_schema_migration(tmp_path, monkeypatch):
    database_path = tmp_path / "legacy.sqlite"
    with sqlite3.connect(database_path) as db:
        db.execute("""CREATE TABLE scores (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            player_name TEXT NOT NULL,
            game_id TEXT NOT NULL,
            score INTEGER NOT NULL CHECK(score >= 0),
            created_at TEXT NOT NULL
        )""")
        db.execute(
            "INSERT INTO scores(player_name, game_id, score, created_at) VALUES (?, ?, ?, ?)",
            ("V1 Player", "tic-tac-toe", 500, "2026-01-01T00:00:00+00:00"),
        )
    monkeypatch.setattr(arcade, "DATABASE_URL", None)
    monkeypatch.setattr(arcade, "DATABASE_PATH", database_path)

    arcade.initialize_database()

    with TestClient(arcade.app) as test_client:
        scores = test_client.get("/api/leaderboard?game_id=tic-tac-toe").json()
    assert scores == [{
        "player_name": "V1 Player",
        "game_id": "tic-tac-toe",
        "score": 500,
        "created_at": "2026-01-01T00:00:00+00:00",
    }]
