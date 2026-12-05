"""REST API for the Pixel Pop Arcade catalog, play sessions, and scores."""
from __future__ import annotations

import os
import sqlite3
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Annotated, Literal
from uuid import UUID, uuid4

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, StringConstraints

try:
    # Vercel builds the API with `api/` as the service root, so the catalog is
    # an adjacent module there. The package import keeps repo-root tests working.
    from catalog import ACHIEVEMENTS, BONUS_TOOLS, CHALLENGE_TEMPLATES, COSMETICS, GAME_IDS, GAME_SCORE_LIMITS, GAMES
except ModuleNotFoundError:
    from api.catalog import ACHIEVEMENTS, BONUS_TOOLS, CHALLENGE_TEMPLATES, COSMETICS, GAME_IDS, GAME_SCORE_LIMITS, GAMES

BASE_DIR = Path(__file__).resolve().parent
DATABASE_URL = os.getenv("DATABASE_URL") or os.getenv("POSTGRES_URL")
if DATABASE_URL and DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = "postgresql://" + DATABASE_URL.removeprefix("postgres://")
DATABASE_PATH = Path(os.getenv(
    "DATABASE_PATH",
    "/tmp/arcade.db" if os.getenv("VERCEL") else str(BASE_DIR / "arcade.db"),
))
def connect() -> sqlite3.Connection:
    if DATABASE_URL:
        import psycopg
        from psycopg.rows import dict_row

        return psycopg.connect(DATABASE_URL, row_factory=dict_row)  # type: ignore[return-value]
    DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)
    db = sqlite3.connect(DATABASE_PATH, timeout=10)
    db.row_factory = sqlite3.Row
    return db


def initialize_database() -> None:
    with connect() as db:
        primary_key = "BIGSERIAL PRIMARY KEY" if DATABASE_URL else "INTEGER PRIMARY KEY AUTOINCREMENT"
        db.execute(f"""CREATE TABLE IF NOT EXISTS scores (
            id {primary_key},
            player_name TEXT NOT NULL,
            game_id TEXT NOT NULL,
            score INTEGER NOT NULL CHECK(score >= 0),
            created_at TEXT NOT NULL,
            session_id TEXT,
            guest_id TEXT
        )""")
        # V1 already has a scores table. Add the nullable link in place so its
        # leaderboard history survives the V2 session rollout.
        if DATABASE_URL:
            columns = {row["column_name"] for row in db.execute("SELECT column_name FROM information_schema.columns WHERE table_name = 'scores'").fetchall()}
            if "session_id" not in columns:
                db.execute("ALTER TABLE scores ADD COLUMN session_id TEXT")
            if "guest_id" not in columns:
                db.execute("ALTER TABLE scores ADD COLUMN guest_id TEXT")
        else:
            columns = {row[1] for row in db.execute("PRAGMA table_info(scores)").fetchall()}
            if "session_id" not in columns:
                db.execute("ALTER TABLE scores ADD COLUMN session_id TEXT")
            if "guest_id" not in columns:
                db.execute("ALTER TABLE scores ADD COLUMN guest_id TEXT")
        db.execute("""CREATE TABLE IF NOT EXISTS game_sessions (
            id TEXT PRIMARY KEY,
            player_name TEXT NOT NULL,
            game_id TEXT NOT NULL,
            guest_id TEXT,
            started_at TEXT NOT NULL,
            completed_at TEXT
        )""")
        if DATABASE_URL:
            session_columns = {row["column_name"] for row in db.execute("SELECT column_name FROM information_schema.columns WHERE table_name = 'game_sessions'").fetchall()}
        else:
            session_columns = {row[1] for row in db.execute("PRAGMA table_info(game_sessions)").fetchall()}
        if "guest_id" not in session_columns:
            db.execute("ALTER TABLE game_sessions ADD COLUMN guest_id TEXT")
        db.execute("""CREATE TABLE IF NOT EXISTS guest_profiles (
            guest_id TEXT PRIMARY KEY,
            player_name TEXT NOT NULL,
            xp INTEGER NOT NULL DEFAULT 0,
            coins INTEGER NOT NULL DEFAULT 0,
            coins_earned INTEGER NOT NULL DEFAULT 0,
            equipped_cosmetic_id TEXT,
            created_at TEXT NOT NULL,
            last_active TEXT NOT NULL
        )""")
        profile_columns = ({row["column_name"] for row in db.execute("SELECT column_name FROM information_schema.columns WHERE table_name = 'guest_profiles'").fetchall()} if DATABASE_URL else {row[1] for row in db.execute("PRAGMA table_info(guest_profiles)").fetchall()})
        if "equipped_cosmetic_id" not in profile_columns:
            db.execute("ALTER TABLE guest_profiles ADD COLUMN equipped_cosmetic_id TEXT")
        db.execute("""CREATE TABLE IF NOT EXISTS player_game_stats (
            guest_id TEXT NOT NULL,
            game_id TEXT NOT NULL,
            plays INTEGER NOT NULL DEFAULT 0,
            total_score INTEGER NOT NULL DEFAULT 0,
            best_score INTEGER NOT NULL DEFAULT 0,
            last_played TEXT NOT NULL,
            PRIMARY KEY (guest_id, game_id)
        )""")
        db.execute("""CREATE TABLE IF NOT EXISTS player_achievements (
            guest_id TEXT NOT NULL,
            achievement_id TEXT NOT NULL,
            unlocked_at TEXT NOT NULL,
            PRIMARY KEY (guest_id, achievement_id)
        )""")
        db.execute("""CREATE TABLE IF NOT EXISTS player_favorites (
            guest_id TEXT NOT NULL,
            game_id TEXT NOT NULL,
            created_at TEXT NOT NULL,
            PRIMARY KEY (guest_id, game_id)
        )""")
        db.execute("""CREATE TABLE IF NOT EXISTS player_inventory (
            guest_id TEXT NOT NULL,
            cosmetic_id TEXT NOT NULL,
            purchased_at TEXT NOT NULL,
            PRIMARY KEY (guest_id, cosmetic_id)
        )""")
        db.execute("""CREATE TABLE IF NOT EXISTS coin_transactions (
            id TEXT PRIMARY KEY,
            guest_id TEXT NOT NULL,
            amount INTEGER NOT NULL,
            reason TEXT NOT NULL,
            created_at TEXT NOT NULL
        )""")
        db.execute("""CREATE TABLE IF NOT EXISTS challenge_completions (
            guest_id TEXT NOT NULL,
            challenge_id TEXT NOT NULL,
            period_key TEXT NOT NULL,
            completed_at TEXT NOT NULL,
            PRIMARY KEY (guest_id, challenge_id, period_key)
        )""")
        db.execute("CREATE INDEX IF NOT EXISTS idx_scores_guest_created ON scores(guest_id, created_at DESC)")
        db.execute("CREATE INDEX IF NOT EXISTS idx_scores_game_score ON scores(game_id, score DESC)")
        db.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_scores_session ON scores(session_id)")
        db.execute("CREATE INDEX IF NOT EXISTS idx_sessions_player_started ON game_sessions(player_name, started_at DESC)")


@asynccontextmanager
async def lifespan(_: FastAPI):
    initialize_database()
    yield


app = FastAPI(
    title="Pixel Pop Arcade API",
    version="2.5.0",
    lifespan=lifespan,
    telemetry={"logs": False},
)
origins = [origin.strip() for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",") if origin.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=False, allow_methods=["GET", "POST", "PATCH", "DELETE"], allow_headers=["Content-Type"])

class ScoreCreate(BaseModel):
    player_name: Annotated[str, StringConstraints(min_length=1, max_length=20, strip_whitespace=True)]
    game_id: str
    score: Annotated[int, Field(ge=0, le=100_000)]
    session_id: UUID


class SessionCreate(BaseModel):
    player_name: Annotated[str, StringConstraints(min_length=1, max_length=20, strip_whitespace=True)]
    game_id: str
    guest_id: UUID | None = None


class ProfileUpdate(BaseModel):
    player_name: Annotated[str, StringConstraints(min_length=1, max_length=20, strip_whitespace=True)]


class GuestRequest(BaseModel):
    guest_id: UUID


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok", "storage": "postgres" if DATABASE_URL else "sqlite"}


@app.get("/api/games")
def list_games() -> list[dict[str, str]]:
    return GAMES


@app.get("/api/bonus-tools")
def list_bonus_tools() -> list[dict[str, str]]:
    return BONUS_TOOLS


@app.post("/api/sessions", status_code=201)
def start_session(payload: SessionCreate) -> dict[str, str]:
    if payload.game_id not in GAME_IDS:
        raise HTTPException(status_code=404, detail="Game not found")
    name = " ".join(payload.player_name.split())
    if not name:
        raise HTTPException(status_code=422, detail="Player name cannot be blank")
    session_id = str(uuid4())
    guest_id = str(payload.guest_id or uuid4())
    started_at = datetime.now(timezone.utc).isoformat(timespec="milliseconds")
    with connect() as db:
        placeholder = "%s" if DATABASE_URL else "?"
        db.execute(
            f"INSERT INTO guest_profiles(guest_id, player_name, created_at, last_active) VALUES ({placeholder}, {placeholder}, {placeholder}, {placeholder}) "
            "ON CONFLICT(guest_id) DO UPDATE SET player_name = EXCLUDED.player_name, last_active = EXCLUDED.last_active",
            (guest_id, name, started_at, started_at),
        )
        db.execute(
            f"INSERT INTO game_sessions(id, player_name, game_id, guest_id, started_at) VALUES ({placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder})",
            (session_id, name, payload.game_id, guest_id, started_at),
        )
    return {"session_id": session_id, "game_id": payload.game_id, "guest_id": guest_id, "started_at": started_at}


def _profile_metrics(db, guest_id: str, name: str | None = None) -> dict[str, object]:
    placeholder = "%s" if DATABASE_URL else "?"
    profile = db.execute(
        f"SELECT player_name, xp, coins, coins_earned, equipped_cosmetic_id, created_at, last_active FROM guest_profiles WHERE guest_id = {placeholder}",
        (guest_id,),
    ).fetchone()
    if not profile:
        raise HTTPException(status_code=404, detail="Guest profile not found")
    stats = db.execute(
        f"SELECT game_id, plays, total_score, best_score, last_played FROM player_game_stats WHERE guest_id = {placeholder} ORDER BY plays DESC, best_score DESC",
        (guest_id,),
    ).fetchall()
    favorite_rows = db.execute(f"SELECT game_id FROM player_favorites WHERE guest_id = {placeholder}", (guest_id,)).fetchall()
    inventory_rows = db.execute(f"SELECT cosmetic_id FROM player_inventory WHERE guest_id = {placeholder}", (guest_id,)).fetchall()
    achievement_rows = db.execute(f"SELECT achievement_id, unlocked_at FROM player_achievements WHERE guest_id = {placeholder} ORDER BY unlocked_at", (guest_id,)).fetchall()
    recent = db.execute(
        f"SELECT game_id, score, created_at FROM scores WHERE guest_id = {placeholder} ORDER BY created_at DESC LIMIT 12",
        (guest_id,),
    ).fetchall()
    activity_since = (datetime.now(timezone.utc).date() - timedelta(days=27)).isoformat()
    activity = db.execute(
        f"SELECT SUBSTR(created_at, 1, 10) AS day, COUNT(*) AS plays FROM scores WHERE guest_id = {placeholder} AND created_at >= {placeholder} GROUP BY SUBSTR(created_at, 1, 10) ORDER BY day",
        (guest_id, f"{activity_since}T00:00:00"),
    ).fetchall()
    xp = int(profile["xp"])
    total_plays = sum(int(row["plays"]) for row in stats)
    favorite_ids = [row["game_id"] for row in favorite_rows]
    inventory_ids = [row["cosmetic_id"] for row in inventory_rows]
    return {
        "guest_id": guest_id,
        "player_name": name or profile["player_name"],
        "xp": xp,
        "level": xp // 100 + 1,
        "xp_into_level": xp % 100,
        "xp_to_next_level": 100,
        "coins": int(profile["coins"]),
        "coins_earned": int(profile["coins_earned"]),
        "equipped_cosmetic_id": profile["equipped_cosmetic_id"],
        "created_at": profile["created_at"],
        "last_active": profile["last_active"],
        "total_plays": total_plays,
        "unique_games": len(stats),
        "games_played": [dict(row) for row in stats],
        "favorite_ids": favorite_ids,
        "inventory_ids": inventory_ids,
        "achievements": [dict(row) for row in achievement_rows],
        "recent_games": [dict(row) for row in recent],
        "activity_days": [dict(row) for row in activity],
        "category_performance": _category_performance(stats),
    }


def _category_performance(stats) -> list[dict[str, object]]:
    scores: dict[str, list[float]] = {}
    game_by_id = {game["id"]: game for game in GAMES}
    for row in stats:
        game_id = row["game_id"]
        if game_id not in game_by_id:
            continue
        category = game_by_id[game_id]["category"]
        avg_score = int(row["total_score"]) / max(1, int(row["plays"]))
        cap = max(1, GAME_SCORE_LIMITS[game_id])
        scores.setdefault(category, []).append(min(100.0, avg_score / cap * 100))
    return [{"category": category, "value": round(sum(values) / len(values)), "games": len(values)} for category, values in sorted(scores.items())]


def _grant_awards(db, guest_id: str, *, xp: int, coins: int, reason: str, now: str) -> None:
    placeholder = "%s" if DATABASE_URL else "?"
    db.execute(
        f"UPDATE guest_profiles SET xp = xp + {placeholder}, coins = coins + {placeholder}, coins_earned = coins_earned + {placeholder}, last_active = {placeholder} WHERE guest_id = {placeholder}",
        (xp, coins, coins, now, guest_id),
    )
    if coins:
        db.execute(
            f"INSERT INTO coin_transactions(id, guest_id, amount, reason, created_at) VALUES ({placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder})",
            (str(uuid4()), guest_id, coins, reason, now),
        )


def _update_challenges(db, guest_id: str, now_dt: datetime) -> list[dict[str, object]]:
    placeholder = "%s" if DATABASE_URL else "?"
    day_key = now_dt.date().isoformat()
    monday = (now_dt.date() - timedelta(days=now_dt.weekday())).isoformat()
    day_start = f"{day_key}T00:00:00"
    week_start = f"{monday}T00:00:00"
    counts = {
        "daily": int(db.execute(
            f"SELECT COUNT(DISTINCT game_id) AS value FROM scores WHERE guest_id = {placeholder} AND created_at >= {placeholder}",
            (guest_id, day_start),
        ).fetchone()["value"]),
        "weekly": int(db.execute(
            f"SELECT COUNT(*) AS value FROM scores WHERE guest_id = {placeholder} AND created_at >= {placeholder}",
            (guest_id, week_start),
        ).fetchone()["value"]),
    }
    completed_now = []
    for cadence, template in CHALLENGE_TEMPLATES.items():
        period = day_key if cadence == "daily" else monday
        challenge_id = f"{cadence}:{period}"
        progress = min(counts[cadence], int(template["target"]))
        if progress < int(template["target"]):
            continue
        cursor = db.execute(
            f"INSERT INTO challenge_completions(guest_id, challenge_id, period_key, completed_at) VALUES ({placeholder}, {placeholder}, {placeholder}, {placeholder}) ON CONFLICT(guest_id, challenge_id, period_key) DO NOTHING",
            (guest_id, cadence, period, now_dt.isoformat(timespec="seconds")),
        )
        if cursor.rowcount == 1:
            _grant_awards(db, guest_id, xp=int(template["reward_xp"]), coins=int(template["reward_coins"]), reason=f"{cadence}-challenge", now=now_dt.isoformat(timespec="seconds"))
            completed_now.append({"id": challenge_id, "name": template["name"], "reward_xp": template["reward_xp"], "reward_coins": template["reward_coins"]})
    return completed_now


def _unlock_achievements(db, guest_id: str, now_dt: datetime) -> list[dict[str, str]]:
    placeholder = "%s" if DATABASE_URL else "?"
    stat_rows = db.execute(f"SELECT game_id, plays FROM player_game_stats WHERE guest_id = {placeholder}", (guest_id,)).fetchall()
    stats = {row["game_id"]: int(row["plays"]) for row in stat_rows}
    plays = sum(stats.values())
    game_by_id = {game["id"]: game for game in GAMES}
    categories = {game_by_id[game_id]["category"] for game_id in stats}
    profile = db.execute(f"SELECT xp, coins_earned FROM guest_profiles WHERE guest_id = {placeholder}", (guest_id,)).fetchone()
    best_score = int(db.execute(f"SELECT COALESCE(MAX(best_score), 0) AS value FROM player_game_stats WHERE guest_id = {placeholder}", (guest_id,)).fetchone()["value"])
    favorites = int(db.execute(f"SELECT COUNT(*) AS value FROM player_favorites WHERE guest_id = {placeholder}", (guest_id,)).fetchone()["value"])
    cosmetics = int(db.execute(f"SELECT COUNT(*) AS value FROM player_inventory WHERE guest_id = {placeholder}", (guest_id,)).fetchone()["value"])
    daily_plays = int(db.execute(
        f"SELECT COUNT(*) AS value FROM scores WHERE guest_id = {placeholder} AND created_at >= {placeholder}",
        (guest_id, f"{now_dt.date().isoformat()}T00:00:00"),
    ).fetchone()["value"])
    active_days = int(db.execute(
        f"SELECT COUNT(DISTINCT SUBSTR(created_at, 1, 10)) AS value FROM scores WHERE guest_id = {placeholder}", (guest_id,),
    ).fetchone()["value"])
    completed = int(db.execute(f"SELECT COUNT(*) AS value FROM challenge_completions WHERE guest_id = {placeholder}", (guest_id,)).fetchone()["value"])
    completed_daily = int(db.execute(f"SELECT COUNT(*) AS value FROM challenge_completions WHERE guest_id = {placeholder} AND challenge_id = 'daily'", (guest_id,)).fetchone()["value"])
    completed_weekly = completed - completed_daily
    metrics: dict[str, int] = {
        "plays": plays, "games": len(stats), "categories": len(categories), "coins_earned": int(profile["coins_earned"]),
        "level": int(profile["xp"]) // 100 + 1, "best_score": best_score, "daily_challenges": completed_daily,
        "weekly_challenges": completed_weekly, "favorites": favorites, "cosmetics": cosmetics,
        "daily_plays": daily_plays, "active_days": active_days,
        "brain_games": sum(count for game_id, count in stats.items() if game_by_id[game_id]["category"] in {"Brain", "Logic", "Puzzle"}),
        "arcade_games": sum(count for game_id, count in stats.items() if game_by_id[game_id]["category"] == "Arcade"),
        "word_games": sum(count for game_id, count in stats.items() if game_by_id[game_id]["category"] == "Word"),
    }
    unlocked: list[dict[str, str]] = []
    for achievement in ACHIEVEMENTS:
        metric = achievement["metric"]
        if metric.startswith("game:"):
            value = stats.get(metric.split(":", 1)[1], 0)
        elif metric.startswith("gameset:"):
            value = sum(stats.get(game_id, 0) for game_id in metric.split(":", 1)[1].split(","))
        else:
            value = metrics.get(metric, 0)
        if value < int(achievement["threshold"]):
            continue
        result = db.execute(
            f"INSERT INTO player_achievements(guest_id, achievement_id, unlocked_at) VALUES ({placeholder}, {placeholder}, {placeholder}) ON CONFLICT(guest_id, achievement_id) DO NOTHING",
            (guest_id, achievement["id"], now_dt.isoformat(timespec="seconds")),
        )
        if result.rowcount == 1:
            _grant_awards(db, guest_id, xp=100, coins=10, reason=f"achievement:{achievement['id']}", now=now_dt.isoformat(timespec="seconds"))
            unlocked.append({"id": achievement["id"], "name": achievement["name"], "description": achievement["description"]})
    return unlocked


@app.get("/api/achievements")
def achievements() -> list[dict[str, object]]:
    return ACHIEVEMENTS


@app.get("/api/profiles/{guest_id}")
def get_profile(guest_id: UUID) -> dict[str, object]:
    with connect() as db:
        return _profile_metrics(db, str(guest_id))


@app.patch("/api/profiles/{guest_id}")
def update_profile(guest_id: UUID, payload: ProfileUpdate) -> dict[str, object]:
    name = " ".join(payload.player_name.split())
    if not name:
        raise HTTPException(status_code=422, detail="Player name cannot be blank")
    with connect() as db:
        placeholder = "%s" if DATABASE_URL else "?"
        updated = db.execute(
            f"UPDATE guest_profiles SET player_name = {placeholder}, last_active = {placeholder} WHERE guest_id = {placeholder}",
            (name, datetime.now(timezone.utc).isoformat(timespec="seconds"), str(guest_id)),
        )
        if updated.rowcount != 1:
            raise HTTPException(status_code=404, detail="Guest profile not found")
        db.execute(f"UPDATE game_sessions SET player_name = {placeholder} WHERE guest_id = {placeholder} AND completed_at IS NULL", (name, str(guest_id)))
        return _profile_metrics(db, str(guest_id))


@app.get("/api/profiles/{guest_id}/challenges")
def profile_challenges(guest_id: UUID) -> dict[str, object]:
    now = datetime.now(timezone.utc)
    day = now.date().isoformat()
    monday = (now.date() - timedelta(days=now.weekday())).isoformat()
    with connect() as db:
        _profile_metrics(db, str(guest_id))
        placeholders = "%s" if DATABASE_URL else "?"
        result = {}
        for cadence, period in (("daily", day), ("weekly", monday)):
            template = CHALLENGE_TEMPLATES[cadence]
            start = f"{period}T00:00:00"
            aggregate = "COUNT(DISTINCT game_id)" if cadence == "daily" else "COUNT(*)"
            count = int(db.execute(
                f"SELECT {aggregate} AS value FROM scores WHERE guest_id = {placeholders} AND created_at >= {placeholders}",
                (str(guest_id), start),
            ).fetchone()["value"])
            completion = db.execute(
                f"SELECT completed_at FROM challenge_completions WHERE guest_id = {placeholders} AND challenge_id = {placeholders} AND period_key = {placeholders}",
                (str(guest_id), cadence, period),
            ).fetchone()
            result[cadence] = {**template, "id": f"{cadence}:{period}", "progress": min(count, int(template["target"])), "period_ends": (now + timedelta(days=1 if cadence == "daily" else 7-now.weekday())).date().isoformat(), "completed": bool(completion)}
        return result


@app.post("/api/profiles/{guest_id}/favorites/{game_id}")
def add_favorite(guest_id: UUID, game_id: str) -> dict[str, bool]:
    if game_id not in GAME_IDS:
        raise HTTPException(status_code=404, detail="Game not found")
    with connect() as db:
        placeholder = "%s" if DATABASE_URL else "?"
        _profile_metrics(db, str(guest_id))
        db.execute(
            f"INSERT INTO player_favorites(guest_id, game_id, created_at) VALUES ({placeholder}, {placeholder}, {placeholder}) ON CONFLICT(guest_id, game_id) DO NOTHING",
            (str(guest_id), game_id, datetime.now(timezone.utc).isoformat(timespec="seconds")),
        )
        _unlock_achievements(db, str(guest_id), datetime.now(timezone.utc))
    return {"favorite": True}


@app.delete("/api/profiles/{guest_id}/favorites/{game_id}")
def remove_favorite(guest_id: UUID, game_id: str) -> dict[str, bool]:
    with connect() as db:
        placeholder = "%s" if DATABASE_URL else "?"
        db.execute(f"DELETE FROM player_favorites WHERE guest_id = {placeholder} AND game_id = {placeholder}", (str(guest_id), game_id))
    return {"favorite": False}


@app.get("/api/shop")
def shop() -> list[dict[str, object]]:
    return COSMETICS


@app.post("/api/shop/{cosmetic_id}/purchase")
def purchase_cosmetic(cosmetic_id: str, payload: GuestRequest) -> dict[str, object]:
    item = next((item for item in COSMETICS if item["id"] == cosmetic_id), None)
    if not item:
        raise HTTPException(status_code=404, detail="Cosmetic not found")
    now = datetime.now(timezone.utc).isoformat(timespec="seconds")
    guest_id = str(payload.guest_id)
    placeholder = "%s" if DATABASE_URL else "?"
    with connect() as db:
        profile = db.execute(f"SELECT coins FROM guest_profiles WHERE guest_id = {placeholder}", (guest_id,)).fetchone()
        if not profile:
            raise HTTPException(status_code=404, detail="Guest profile not found")
        owned = db.execute(f"SELECT 1 FROM player_inventory WHERE guest_id = {placeholder} AND cosmetic_id = {placeholder}", (guest_id, cosmetic_id)).fetchone()
        if owned:
            raise HTTPException(status_code=409, detail="This cosmetic is already in your collection")
        debit = db.execute(
            f"UPDATE guest_profiles SET coins = coins - {placeholder}, last_active = {placeholder} WHERE guest_id = {placeholder} AND coins >= {placeholder}",
            (item["price"], now, guest_id, item["price"]),
        )
        if debit.rowcount != 1:
            raise HTTPException(status_code=409, detail="You need more PopCoins for this item")
        db.execute(f"INSERT INTO player_inventory(guest_id, cosmetic_id, purchased_at) VALUES ({placeholder}, {placeholder}, {placeholder})", (guest_id, cosmetic_id, now))
        db.execute(f"INSERT INTO coin_transactions(id, guest_id, amount, reason, created_at) VALUES ({placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder})", (str(uuid4()), guest_id, -int(item["price"]), f"purchase:{cosmetic_id}", now))
        newly_unlocked = _unlock_achievements(db, guest_id, datetime.now(timezone.utc))
        profile = _profile_metrics(db, guest_id)
    return {"item": item, "profile": profile, "unlocked": newly_unlocked}


@app.patch("/api/profiles/{guest_id}/cosmetics/{cosmetic_id}")
def equip_cosmetic(guest_id: UUID, cosmetic_id: str) -> dict[str, object]:
    if not any(item["id"] == cosmetic_id for item in COSMETICS):
        raise HTTPException(status_code=404, detail="Cosmetic not found")
    placeholder = "%s" if DATABASE_URL else "?"
    with connect() as db:
        owned = db.execute(f"SELECT 1 FROM player_inventory WHERE guest_id = {placeholder} AND cosmetic_id = {placeholder}", (str(guest_id), cosmetic_id)).fetchone()
        if not owned:
            raise HTTPException(status_code=409, detail="Unlock this cosmetic before equipping it")
        updated = db.execute(f"UPDATE guest_profiles SET equipped_cosmetic_id = {placeholder} WHERE guest_id = {placeholder}", (cosmetic_id, str(guest_id)))
        if updated.rowcount != 1:
            raise HTTPException(status_code=404, detail="Guest profile not found")
        return _profile_metrics(db, str(guest_id))


@app.get("/api/leaderboard")
def leaderboard(game_id: str | None = None, limit: Annotated[int, Query(ge=1, le=100)] = 10, season: Literal["current", "all-time"] = "all-time") -> list[dict[str, object]]:
    if game_id is not None and game_id not in GAME_IDS:
        raise HTTPException(status_code=404, detail="Game not found")
    placeholder = "%s" if DATABASE_URL else "?"
    sql = "SELECT player_name, game_id, score, created_at FROM scores"
    values: tuple[object, ...] = ()
    conditions: list[str] = []
    if game_id:
        conditions.append(f"game_id = {placeholder}")
        values = (game_id,)
    if season == "current":
        now = datetime.now(timezone.utc)
        month_start = datetime(now.year, now.month, 1, tzinfo=timezone.utc).isoformat(timespec="seconds")
        conditions.append(f"created_at >= {placeholder}")
        values += (month_start,)
    if conditions:
        sql += " WHERE " + " AND ".join(conditions)
    sql += f" ORDER BY score DESC, created_at ASC LIMIT {placeholder}"
    values += (limit,)
    with connect() as db:
        rows = db.execute(sql, values).fetchall()
    return [dict(row) for row in rows]


@app.post("/api/scores", status_code=201)
def submit_score(payload: ScoreCreate) -> dict[str, object]:
    if payload.game_id not in GAME_IDS:
        raise HTTPException(status_code=404, detail="Game not found")
    name = " ".join(payload.player_name.split())
    if not name:
        raise HTTPException(status_code=422, detail="Player name cannot be blank")
    created_at = datetime.now(timezone.utc).isoformat(timespec="seconds")
    session_id = str(payload.session_id)
    placeholder = "%s" if DATABASE_URL else "?"
    with connect() as db:
        session = db.execute(
            f"SELECT player_name, game_id, guest_id, started_at, completed_at FROM game_sessions WHERE id = {placeholder}",
            (session_id,),
        ).fetchone()
        if not session:
            raise HTTPException(status_code=404, detail="Play session not found")
        if session["completed_at"]:
            raise HTTPException(status_code=409, detail="Play session has already been submitted")
        if session["game_id"] != payload.game_id or session["player_name"] != name:
            raise HTTPException(status_code=409, detail="Score does not match its play session")
        if payload.score > GAME_SCORE_LIMITS[payload.game_id]:
            raise HTTPException(status_code=422, detail="Score exceeds this game's maximum")

        try:
            started_at = datetime.fromisoformat(session["started_at"])
            elapsed_seconds = (datetime.now(timezone.utc) - started_at).total_seconds()
        except (TypeError, ValueError):
            raise HTTPException(status_code=409, detail="Play session timestamp is invalid") from None
        if elapsed_seconds < 0 or elapsed_seconds > 24 * 60 * 60:
            raise HTTPException(status_code=409, detail="Play session has expired")

        # Mark the session complete and insert its score in the same database
        # transaction. The unique session_id also prevents duplicate scores.
        update = db.execute(
            f"UPDATE game_sessions SET completed_at = {placeholder} WHERE id = {placeholder} AND completed_at IS NULL",
            (created_at, session_id),
        )
        if update.rowcount != 1:
            raise HTTPException(status_code=409, detail="Play session has already been submitted")
        guest_id = session["guest_id"]
        insert_sql = f"INSERT INTO scores(player_name, game_id, score, created_at, session_id, guest_id) VALUES ({placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder})"
        values = (name, payload.game_id, payload.score, created_at, session_id, guest_id)
        if DATABASE_URL:
            row = db.execute(
                insert_sql + " RETURNING player_name, game_id, score, created_at",
                values,
            ).fetchone()
        else:
            cursor = db.execute(insert_sql, values)
            row = db.execute(
                f"SELECT player_name, game_id, score, created_at FROM scores WHERE id = {placeholder}",
                (cursor.lastrowid,),
            ).fetchone()
        now_dt = datetime.now(timezone.utc)
        db.execute(
            f"INSERT INTO player_game_stats(guest_id, game_id, plays, total_score, best_score, last_played) VALUES ({placeholder}, {placeholder}, 1, {placeholder}, {placeholder}, {placeholder}) "
            "ON CONFLICT(guest_id, game_id) DO UPDATE SET plays = player_game_stats.plays + 1, total_score = player_game_stats.total_score + EXCLUDED.total_score, best_score = CASE WHEN player_game_stats.best_score > EXCLUDED.best_score THEN player_game_stats.best_score ELSE EXCLUDED.best_score END, last_played = EXCLUDED.last_played",
            (guest_id, payload.game_id, payload.score, payload.score, created_at),
        )
        day_start = f"{now_dt.date().isoformat()}T00:00:00"
        daily_plays = int(db.execute(
            f"SELECT COUNT(*) AS value FROM scores WHERE guest_id = {placeholder} AND created_at >= {placeholder}",
            (guest_id, day_start),
        ).fetchone()["value"])
        base_xp = 20 if daily_plays <= 10 else 0
        base_coins = 5 if daily_plays <= 10 else 0
        if base_xp or base_coins:
            _grant_awards(db, guest_id, xp=base_xp, coins=base_coins, reason="game-complete", now=created_at)
        challenge_rewards = _update_challenges(db, guest_id, now_dt)
        achievement_rewards = _unlock_achievements(db, guest_id, now_dt)
        progression = _profile_metrics(db, guest_id, name)
    saved = dict(row)
    saved["progression"] = progression
    saved["rewards"] = {
        "xp": base_xp + sum(int(reward["reward_xp"]) for reward in challenge_rewards) + 100 * len(achievement_rewards),
        "coins": base_coins + sum(int(reward["reward_coins"]) for reward in challenge_rewards) + 10 * len(achievement_rewards),
        "challenges": challenge_rewards,
        "achievements": achievement_rewards,
    }
    return saved


