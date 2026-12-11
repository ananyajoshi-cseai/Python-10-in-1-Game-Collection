import sqlite3
import urllib.error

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


def test_new_supabase_secret_key_is_not_sent_as_bearer(monkeypatch):
    monkeypatch.setattr(arcade, "SUPABASE_SECRET_KEY", "sb_secret_test")
    headers = arcade._supabase_admin_headers()
    assert headers == {"apikey": "sb_secret_test"}


def test_legacy_supabase_service_key_keeps_compatibility(monkeypatch):
    monkeypatch.setattr(arcade, "SUPABASE_SECRET_KEY", "legacy-service-jwt")
    headers = arcade._supabase_admin_headers()
    assert headers == {
        "apikey": "legacy-service-jwt",
        "Authorization": "Bearer legacy-service-jwt",
    }


def test_catalog_has_forty_playable_games(client):
    response = client.get("/api/games")
    assert response.status_code == 200
    assert len(response.json()) == 40
    assert len({game["id"] for game in response.json()}) == 40
    assert {"chess", "checkers", "space-invaders", "pixel-maze-chase", "bubble-shooter", "fruit-slice", "ludo", "solitaire", "nonogram", "beat-rush"} <= {game["id"] for game in response.json()}


def test_v3_achievement_catalog_has_one_hundred_awards(client):
    awards = client.get("/api/achievements").json()
    assert len(awards) == 100
    completionist = next(award for award in awards if award["id"] == "completionist")
    assert completionist["threshold"] == 40


def test_guest_progression_challenges_favorites_and_shop(client):
    # Use the guest identity returned by a newly opened session.
    assert any(game["id"] == "snake" for game in client.get("/api/games").json())
    opened = client.post("/api/sessions", json={"game_id": "snake", "player_name": "Pixel Player"}).json()
    guest_id = opened["guest_id"]
    saved = client.post("/api/scores", json={
        "session_id": opened["session_id"], "player_name": "Pixel Player", "game_id": "snake", "score": 300,
    })
    assert saved.status_code == 201
    assert saved.json()["rewards"]["xp"] >= 20
    profile = client.get(f"/api/profiles/{guest_id}")
    assert profile.status_code == 200
    assert profile.json()["total_plays"] == 1
    assert profile.json()["xp"] >= 20
    assert profile.json()["coins"] >= 5
    assert client.post(f"/api/profiles/{guest_id}/favorites/snake").json() == {"favorite": True}
    assert "snake" in client.get(f"/api/profiles/{guest_id}").json()["favorite_ids"]
    assert client.get(f"/api/profiles/{guest_id}/challenges").json()["daily"]["progress"] == 1
    assert client.get("/api/shop").status_code == 200
    assert client.get("/api/achievements").json()[0]["id"] == "first-pop"


def test_daily_challenge_awards_once_and_cosmetics_can_be_equipped(client):
    guest_id = "85c92ee2-5144-47fd-8f0b-6ee14d3e3bb2"
    games = ["snake", "2048", "sudoku"]
    rewards = []
    for game_id in games:
        session = client.post("/api/sessions", json={"game_id": game_id, "player_name": "Quest Player", "guest_id": guest_id}).json()
        result = client.post("/api/scores", json={
            "session_id": session["session_id"], "player_name": "Quest Player", "game_id": game_id, "score": 100,
        })
        assert result.status_code == 201
        rewards.append(result.json()["rewards"])

    assert any(challenge["id"].startswith("daily:") for reward in rewards for challenge in reward["challenges"])
    assert sum(reward["xp"] for reward in rewards) >= 210
    challenges = client.get(f"/api/profiles/{guest_id}/challenges").json()
    assert challenges["daily"]["progress"] == 3
    assert challenges["daily"]["completed"] is True

    profile = client.get(f"/api/profiles/{guest_id}").json()
    assert profile["category_performance"]
    edited = client.patch(f"/api/profiles/{guest_id}", json={"player_name": "Quest Champion"})
    assert edited.status_code == 200
    assert edited.json()["player_name"] == "Quest Champion"

    purchase = client.post("/api/shop/frame-candy/purchase", json={"guest_id": guest_id})
    assert purchase.status_code == 200
    assert "frame-candy" in purchase.json()["profile"]["inventory_ids"]
    equipped = client.patch(f"/api/profiles/{guest_id}/cosmetics/frame-candy")
    assert equipped.status_code == 200
    assert equipped.json()["equipped_cosmetic_id"] == "frame-candy"
    assert client.patch(f"/api/profiles/{guest_id}/cosmetics/theme-mint").status_code == 409
    assert client.post("/api/shop/frame-candy/purchase", json={"guest_id": guest_id}).status_code == 409


def test_daily_progression_rewards_stop_after_ten_runs(client):
    guest_id = "e48b5837-396e-4c22-a3d0-384ea6ca553f"
    rewards = []
    for _ in range(11):
        session = client.post("/api/sessions", json={"game_id": "magic-8-ball", "player_name": "Daily Player", "guest_id": guest_id}).json()
        result = client.post("/api/scores", json={
            "session_id": session["session_id"], "player_name": "Daily Player", "game_id": "magic-8-ball", "score": 1,
        })
        assert result.status_code == 201
        rewards.append(result.json()["rewards"])

    assert rewards[-1]["xp"] == 0
    assert rewards[-1]["coins"] == 0
    profile = client.get(f"/api/profiles/{guest_id}").json()
    assert profile["total_plays"] == 11
    assert client.get("/api/leaderboard?game_id=magic-8-ball&season=current").json()


def test_score_requires_a_matching_play_session_and_is_one_time(client):
    opened = client.post("/api/sessions", json={"game_id": "tic-tac-toe", "player_name": "Pixel Player"}).json()
    session_id = opened["session_id"]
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
    profile = client.get(f"/api/profiles/{opened['guest_id']}").json()
    assert profile["total_plays"] == 1
    assert profile["xp"] == saved.json()["progression"]["xp"]
    with arcade.connect() as db:
        rewards = db.execute(
            "SELECT COUNT(*) AS value FROM coin_transactions WHERE guest_id = ? AND reason = 'game-complete'",
            (opened["guest_id"],),
        ).fetchone()["value"]
    assert rewards == 1


def test_write_requests_reject_unknown_fields(client):
    response = client.post("/api/sessions", json={
        "game_id": "snake",
        "player_name": "Pixel Player",
        "unexpected": "must not be silently accepted",
    })
    assert response.status_code == 422


def test_session_creation_is_rate_limited_per_guest(client, monkeypatch):
    guest_id = "b9ae2fa0-c897-4cb4-b168-9021083b1662"
    monkeypatch.setitem(arcade.RATE_LIMIT_POLICIES, "session", (1, 60))
    body = {"game_id": "snake", "player_name": "Pixel Player", "guest_id": guest_id}

    assert client.post("/api/sessions", json=body).status_code == 201
    limited = client.post("/api/sessions", json=body)
    assert limited.status_code == 429
    assert int(limited.headers["retry-after"]) > 0


def test_network_limit_blocks_guest_id_rotation_on_vercel(client, monkeypatch):
    monkeypatch.setenv("VERCEL", "1")
    monkeypatch.setitem(arcade.RATE_LIMIT_POLICIES, "network-write", (1, 60))
    headers = {"x-vercel-forwarded-for": "198.51.100.24"}
    first = client.post("/api/sessions", headers=headers, json={
        "game_id": "snake", "player_name": "Guest One", "guest_id": "11719aa1-500a-4bd5-94ee-b35af275f4a1",
    })
    second = client.post("/api/sessions", headers=headers, json={
        "game_id": "snake", "player_name": "Guest Two", "guest_id": "d5641a21-7584-4322-a463-d3950a86ec92",
    })
    assert first.status_code == 201
    assert second.status_code == 429


def test_forwarded_ip_is_ignored_outside_vercel(client, monkeypatch):
    monkeypatch.delenv("VERCEL", raising=False)
    monkeypatch.setitem(arcade.RATE_LIMIT_POLICIES, "network-write", (1, 60))
    first = client.post("/api/sessions", headers={"x-vercel-forwarded-for": "198.51.100.1"}, json={
        "game_id": "snake", "player_name": "Guest One", "guest_id": "2c65025d-4674-4c62-82c0-bc328322d014",
    })
    second = client.post("/api/sessions", headers={"x-vercel-forwarded-for": "198.51.100.2"}, json={
        "game_id": "snake", "player_name": "Guest Two", "guest_id": "6daf7123-95a6-471a-b166-b34d7778438b",
    })
    assert first.status_code == 201
    assert second.status_code == 429


def test_expired_supabase_token_is_rejected(client, monkeypatch):
    monkeypatch.setattr(arcade, "SUPABASE_URL", "https://supabase.example")
    monkeypatch.setattr(arcade, "SUPABASE_PUBLISHABLE_KEY", "public-test-key")

    def reject_token(*args, **kwargs):
        raise urllib.error.HTTPError("https://supabase.example/auth/v1/user", 401, "expired", {}, None)

    monkeypatch.setattr(arcade.urllib.request, "urlopen", reject_token)
    response = client.get("/api/account/me", headers={"Authorization": "Bearer expired-token"})
    assert response.status_code == 401
    assert "invalid or expired" in response.json()["detail"]


def test_linked_guest_profile_rejects_missing_or_wrong_account(client, monkeypatch):
    guest_id = "614ac365-97c1-42a4-a50f-2655fc598f3a"
    opened = client.post("/api/sessions", json={
        "game_id": "snake", "player_name": "Linked Player", "guest_id": guest_id,
    })
    assert opened.status_code == 201

    def fake_supabase_user(authorization):
        if authorization == "Bearer owner": return "owner-account"
        if authorization == "Bearer other": return "other-account"
        raise arcade.HTTPException(status_code=401, detail="Sign in")

    monkeypatch.setattr(arcade, "_supabase_user", fake_supabase_user)
    with arcade.connect() as db:
        db.execute(
            "INSERT INTO account_profiles(account_id, guest_id, created_at) VALUES (?, ?, ?)",
            ("owner-account", guest_id, "2026-12-11T00:00:00+00:00"),
        )

    path = f"/api/profiles/{guest_id}"
    assert client.get(path).status_code == 401
    assert client.get(path, headers={"Authorization": "Bearer other"}).status_code == 403
    assert client.get(path, headers={"Authorization": "Bearer owner"}).status_code == 200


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
