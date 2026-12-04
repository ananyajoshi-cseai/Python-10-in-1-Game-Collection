"""Small REST API for Pixel Pop Arcade scores."""
from __future__ import annotations

import os
import sqlite3
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Annotated

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from starlette.staticfiles import StaticFiles

BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIST = BASE_DIR.parent / "frontend" / "dist"
DATABASE_URL = os.getenv("DATABASE_URL") or os.getenv("POSTGRES_URL")
if DATABASE_URL and DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = "postgresql://" + DATABASE_URL.removeprefix("postgres://")
DATABASE_PATH = Path(os.getenv(
    "DATABASE_PATH",
    "/tmp/arcade.db" if os.getenv("VERCEL") else str(BASE_DIR / "arcade.db"),
))
GAMES = [
    {"id": "tic-tac-toe", "name": "Tic-Tac-Toe", "category": "Strategy", "description": "Outsmart the computer and claim three in a row.", "icon": "grid-3x3", "color": "mint", "players": "1 player", "duration": "2–4 min"},
    {"id": "memory-match", "name": "Memory Match", "category": "Puzzle", "description": "Flip the cards, find every pair, beat your best moves.", "icon": "brain", "color": "pink", "players": "1 player", "duration": "2–5 min"},
    {"id": "quick-math", "name": "Quick Math", "category": "Brain", "description": "Solve ten speedy sums before the clock runs out.", "icon": "zap", "color": "yellow", "players": "1 player", "duration": "1–2 min"},
    {"id": "reaction-tap", "name": "Reaction Tap", "category": "Reflex", "description": "Wait for the signal, then tap as fast as you can.", "icon": "mouse-pointer-2", "color": "blue", "players": "1 player", "duration": "1 min"},
    {"id": "blackjack", "name": "Blackjack", "category": "Cards", "description": "Get closer to 21 than the dealer without going over.", "icon": "brain", "color": "mint", "players": "1 player", "duration": "2–5 min"},
    {"id": "dice-rolling", "name": "Dice Rolling Simulator", "category": "Luck", "description": "Pick your dice and roll for a high total.", "icon": "zap", "color": "yellow", "players": "1 player", "duration": "1 min"},
    {"id": "mad-libs", "name": "Mad Libs", "category": "Creative", "description": "Fill in a few words and make a wonderfully weird story.", "icon": "brain", "color": "pink", "players": "1 player", "duration": "2 min"},
    {"id": "magic-8-ball", "name": "Magic 8-Ball", "category": "Luck", "description": "Ask a yes-or-no question and get a mysterious answer.", "icon": "zap", "color": "blue", "players": "1 player", "duration": "1 min"},
    {"id": "password-generator", "name": "Password Generator", "category": "Tools", "description": "Make a strong random password right in your browser.", "icon": "brain", "color": "mint", "players": "1 player", "duration": "1 min"},
    {"id": "pet-simulator", "name": "Pet Simulator", "category": "Cozy", "description": "Feed, play with, and tuck in your tiny virtual pet.", "icon": "brain", "color": "pink", "players": "1 player", "duration": "2 min"},
    {"id": "quiz", "name": "Quick Quiz", "category": "Brain", "description": "Answer five bite-sized trivia questions.", "icon": "zap", "color": "yellow", "players": "1 player", "duration": "2 min"},
    {"id": "random-number", "name": "Number Guesser", "category": "Puzzle", "description": "Find the secret number in seven guesses or fewer.", "icon": "grid-3x3", "color": "blue", "players": "1 player", "duration": "1–2 min"},
    {"id": "rock-paper-scissors", "name": "Rock Paper Scissors", "category": "Arcade", "description": "Challenge the arcade bot in a first-to-three match.", "icon": "mouse-pointer-2", "color": "pink", "players": "1 player", "duration": "1–2 min"},
    {"id": "word-scramble", "name": "Word Scramble", "category": "Puzzle", "description": "Untangle a scrambled word before your tries run out.", "icon": "brain", "color": "mint", "players": "1 player", "duration": "1–2 min"},
    {"id": "connect-four", "name": "Connect Four", "category": "Strategy", "description": "Drop tokens and connect four before the arcade bot does.", "icon": "grid-3x3", "color": "yellow", "players": "1 player", "duration": "2–4 min"},
]
GAME_IDS = {game["id"] for game in GAMES}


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
            created_at TEXT NOT NULL
        )""")
        db.execute("CREATE INDEX IF NOT EXISTS idx_scores_game_score ON scores(game_id, score DESC)")


@asynccontextmanager
async def lifespan(_: FastAPI):
    initialize_database()
    yield


app = FastAPI(title="Pixel Pop Arcade API", version="1.0.0", lifespan=lifespan)
origins = [origin.strip() for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",") if origin.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=False, allow_methods=["GET", "POST"], allow_headers=["Content-Type"])

class ScoreCreate(BaseModel):
    player_name: Annotated[str, Field(min_length=1, max_length=20, strip_whitespace=True)]
    game_id: str
    score: Annotated[int, Field(ge=0, le=100_000)]


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok", "storage": "postgres" if DATABASE_URL else "sqlite"}


@app.get("/api/games")
def list_games() -> list[dict[str, str]]:
    return GAMES


@app.get("/api/leaderboard")
def leaderboard(game_id: str | None = None, limit: Annotated[int, Query(ge=1, le=100)] = 10) -> list[dict[str, object]]:
    if game_id is not None and game_id not in GAME_IDS:
        raise HTTPException(status_code=404, detail="Game not found")
    placeholder = "%s" if DATABASE_URL else "?"
    sql = "SELECT player_name, game_id, score, created_at FROM scores"
    values: tuple[object, ...] = ()
    if game_id:
        sql += f" WHERE game_id = {placeholder}"
        values = (game_id,)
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
    with connect() as db:
        placeholder = "%s" if DATABASE_URL else "?"
        insert_sql = f"INSERT INTO scores(player_name, game_id, score, created_at) VALUES ({placeholder}, {placeholder}, {placeholder}, {placeholder})"
        values = (name, payload.game_id, payload.score, created_at)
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
    return dict(row)


# Keep the frontend mount after every API route so `/api/*` stays in FastAPI.
# Vercel promotes mounted assets to its CDN; locally this is inactive until the
# frontend has been built.
if FRONTEND_DIST.is_dir():
    app.mount("/", StaticFiles(directory=str(FRONTEND_DIST), html=True), name="frontend")
