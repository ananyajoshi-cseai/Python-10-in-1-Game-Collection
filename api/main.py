"""REST API for the Pixel Pop Arcade catalog, play sessions, and scores."""
from __future__ import annotations

import os
import sqlite3
import json
import hashlib
import hmac
import ipaddress
import urllib.error
import urllib.request
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Annotated, Literal
import re
from uuid import UUID, uuid4

from fastapi import FastAPI, Header, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field, StringConstraints

try:
    # Vercel builds the API with `api/` as the service root, so the catalog is
    # an adjacent module there. The package import keeps repo-root tests working.
    from catalog import ACHIEVEMENTS, BONUS_TOOLS, CHALLENGE_TEMPLATES, COSMETICS, GAME_IDS, GAME_SCORE_LIMITS, GAMES, WORLD_GAME_IDS
except ModuleNotFoundError:
    from api.catalog import ACHIEVEMENTS, BONUS_TOOLS, CHALLENGE_TEMPLATES, COSMETICS, GAME_IDS, GAME_SCORE_LIMITS, GAMES, WORLD_GAME_IDS

BASE_DIR = Path(__file__).resolve().parent
DATABASE_URL = os.getenv("DATABASE_URL") or os.getenv("POSTGRES_URL")
SUPABASE_URL = os.getenv("SUPABASE_URL", "").rstrip("/")
SUPABASE_PUBLISHABLE_KEY = os.getenv("SUPABASE_PUBLISHABLE_KEY") or os.getenv("SUPABASE_ANON_KEY", "")
SUPABASE_SECRET_KEY = os.getenv("SUPABASE_SECRET_KEY") or os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")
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
        db.execute("""CREATE TABLE IF NOT EXISTS account_profiles (
            account_id TEXT PRIMARY KEY,
            guest_id TEXT NOT NULL UNIQUE,
            created_at TEXT NOT NULL
        )""")
        db.execute("""CREATE TABLE IF NOT EXISTS account_visibility (
            account_id TEXT PRIMARY KEY,
            is_private BOOLEAN NOT NULL DEFAULT TRUE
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
        db.execute("""CREATE TABLE IF NOT EXISTS api_rate_limits (
            bucket TEXT NOT NULL,
            principal TEXT NOT NULL,
            window_id BIGINT NOT NULL,
            request_count INTEGER NOT NULL,
            PRIMARY KEY (bucket, principal)
        )""")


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
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=False, allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"], allow_headers=["Content-Type", "Authorization"])

class StrictRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")


class ScoreCreate(StrictRequest):
    player_name: Annotated[str, StringConstraints(min_length=1, max_length=20, strip_whitespace=True)]
    game_id: Annotated[str, StringConstraints(min_length=1, max_length=40)]
    score: Annotated[int, Field(ge=0, le=100_000)]
    session_id: UUID


class SessionCreate(StrictRequest):
    player_name: Annotated[str, StringConstraints(min_length=1, max_length=20, strip_whitespace=True)]
    game_id: Annotated[str, StringConstraints(min_length=1, max_length=40)]
    guest_id: UUID | None = None


class ProfileUpdate(StrictRequest):
    player_name: Annotated[str, StringConstraints(min_length=1, max_length=20, strip_whitespace=True)]


class GuestRequest(StrictRequest):
    guest_id: UUID


class AccountLinkRequest(StrictRequest):
    guest_id: UUID


class RoomCreate(StrictRequest):
    game_id: Literal["chess", "tic-tac-toe", "connect-four"]


class RoomMove(StrictRequest):
    version: int = Field(ge=0)
    move: dict[Annotated[str, StringConstraints(max_length=16)], int | Annotated[str, StringConstraints(max_length=8)]] = Field(max_length=4)


class SocialProfileUpdate(StrictRequest):
    username: Annotated[str, StringConstraints(min_length=3, max_length=20, pattern=r"^[a-zA-Z0-9_]+$")]
    is_private: bool = True


class FriendRequestCreate(StrictRequest):
    username: Annotated[str, StringConstraints(min_length=3, max_length=20, pattern=r"^[a-zA-Z0-9_]+$")]


RATE_LIMIT_POLICIES: dict[str, tuple[int, int]] = {
    "session": (30, 60),
    "score": (30, 60),
    "profile-write": (20, 60),
    "account-link": (5, 3600),
    "account-delete": (3, 3600),
    "social-write": (12, 60),
    "room-create": (10, 60),
    "room-join": (20, 60),
    "room-move": (60, 60),
    "network-write": (600, 60),
}
RATE_LIMIT_HASH_SECRET = os.getenv("RATE_LIMIT_HASH_SECRET") or SUPABASE_SECRET_KEY or DATABASE_URL or "local-only-rate-limit-key"


def _rate_limit(bucket: str, principal: str) -> None:
    """Apply a shared SQLite/Postgres fixed-window limit for a stable principal."""
    limit, window_seconds = RATE_LIMIT_POLICIES[bucket]
    now = int(datetime.now(timezone.utc).timestamp())
    window_id = now // window_seconds
    placeholder = "%s" if DATABASE_URL else "?"
    with connect() as db:
        db.execute(
            f"INSERT INTO api_rate_limits(bucket, principal, window_id, request_count) VALUES ({placeholder}, {placeholder}, {placeholder}, 1) "
            "ON CONFLICT(bucket, principal) DO UPDATE SET "
            "request_count = CASE WHEN api_rate_limits.window_id = EXCLUDED.window_id THEN api_rate_limits.request_count + 1 ELSE 1 END, "
            "window_id = EXCLUDED.window_id",
            (bucket, principal, window_id),
        )
        row = db.execute(
            f"SELECT request_count FROM api_rate_limits WHERE bucket = {placeholder} AND principal = {placeholder}",
            (bucket, principal),
        ).fetchone()
    if row and int(row["request_count"]) > limit:
        retry_after = window_seconds - (now % window_seconds)
        raise HTTPException(status_code=429, detail="Too many requests. Please try again shortly.", headers={"Retry-After": str(retry_after)})


def _rate_network(request: Request) -> None:
    """Add a coarse network limit; trust Vercel's overwritten client-IP header only on Vercel."""
    if os.getenv("VERCEL"):
        address = request.headers.get("x-vercel-forwarded-for")
        if not address:
            return
    else:
        address = request.client.host if request.client else None
    if not address:
        return
    address = address.split(",", 1)[0].strip()
    try:
        normalized = ipaddress.ip_address(address).compressed
    except ValueError:
        if os.getenv("VERCEL"):
            return
        normalized = address.lower()
    digest = hmac.new(RATE_LIMIT_HASH_SECRET.encode(), normalized.encode(), hashlib.sha256).hexdigest()
    _rate_limit("network-write", f"network:{digest}")


def _rate_account(bucket: str, account_id: str, request: Request) -> None:
    _rate_limit(bucket, f"account:{account_id}")
    _rate_network(request)


def _rate_guest(bucket: str, guest_id: str, request: Request) -> None:
    _rate_limit(bucket, f"guest:{guest_id}")
    _rate_network(request)


def _supabase_user(authorization: str | None) -> str:
    if not SUPABASE_URL or not SUPABASE_PUBLISHABLE_KEY:
        raise HTTPException(status_code=503, detail="Account sync is not configured on this server")
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Sign in to link your arcade profile")
    request = urllib.request.Request(
        f"{SUPABASE_URL}/auth/v1/user",
        headers={"apikey": SUPABASE_PUBLISHABLE_KEY, "Authorization": authorization},
    )
    try:
        with urllib.request.urlopen(request, timeout=5) as response:
            payload = json.loads(response.read())
    except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError):
        raise HTTPException(status_code=401, detail="Your sign-in session is invalid or expired")
    user_id = payload.get("id")
    if not isinstance(user_id, str):
        raise HTTPException(status_code=401, detail="Supabase did not return a valid account")
    return user_id


def _supabase_admin_headers() -> dict[str, str]:
    """Build server-side Supabase credentials for secret or legacy JWT keys."""
    headers = {"apikey": SUPABASE_SECRET_KEY}
    # New sb_secret keys are API keys, not JWTs. Legacy service-role JWTs
    # still need the Authorization header during migration.
    if not SUPABASE_SECRET_KEY.startswith("sb_secret_"):
        headers["Authorization"] = f"Bearer {SUPABASE_SECRET_KEY}"
    return headers


def _authorize_guest(db, guest_id: str, authorization: str | None) -> None:
    placeholder = "%s" if DATABASE_URL else "?"
    owner = db.execute(f"SELECT account_id FROM account_profiles WHERE guest_id = {placeholder}", (guest_id,)).fetchone()
    if owner and _supabase_user(authorization) != owner["account_id"]:
        raise HTTPException(status_code=403, detail="This arcade profile belongs to another signed-in account")


def _supabase_rest(method: str, resource: str, payload: dict[str, object] | None = None, *, prefer: str = "return=representation") -> list[dict[str, object]]:
    if not SUPABASE_URL or not SUPABASE_SECRET_KEY:
        raise HTTPException(status_code=503, detail="Private rooms need the server-side Supabase secret key")
    body = json.dumps(payload).encode() if payload is not None else None
    headers = {**_supabase_admin_headers(), "Content-Type": "application/json", "Prefer": prefer}
    request = urllib.request.Request(
        f"{SUPABASE_URL}/rest/v1/{resource}", data=body, method=method,
        headers=headers,
    )
    try:
        with urllib.request.urlopen(request, timeout=8) as response:
            data = response.read()
            return json.loads(data) if data else []
    except urllib.error.HTTPError as error:
        if error.code in {409, 412}:
            raise HTTPException(status_code=409, detail="Room changed. Refresh and try your move again") from error
        raise HTTPException(status_code=502, detail="Supabase room storage rejected the request") from error
    except (urllib.error.URLError, TimeoutError):
        raise HTTPException(status_code=502, detail="Supabase room service is temporarily unavailable")


def _room_for_player(room_id: UUID, user_id: str) -> dict[str, object]:
    rows = _supabase_rest("GET", f"multiplayer_rooms?id=eq.{room_id}&select=*")
    if not rows or (rows[0].get("host_uid") != user_id and rows[0].get("guest_uid") != user_id):
        raise HTTPException(status_code=404, detail="Private room not found")
    return rows[0]


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok", "storage": "postgres" if DATABASE_URL else "sqlite"}


@app.get("/api/account/me")
def account_profile(authorization: Annotated[str | None, Header()] = None) -> dict[str, object]:
    account_id = _supabase_user(authorization)
    placeholder = "%s" if DATABASE_URL else "?"
    with connect() as db:
        row = db.execute(f"SELECT guest_id FROM account_profiles WHERE account_id = {placeholder}", (account_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="No arcade profile is linked to this account yet")
        return _profile_metrics(db, row["guest_id"])


@app.post("/api/account/link", status_code=201)
def link_account(payload: AccountLinkRequest, request: Request, authorization: Annotated[str | None, Header()] = None) -> dict[str, object]:
    account_id = _supabase_user(authorization)
    _rate_account("account-link", account_id, request)
    now = datetime.now(timezone.utc).isoformat(timespec="seconds")
    placeholder = "%s" if DATABASE_URL else "?"
    with connect() as db:
        if not db.execute(f"SELECT guest_id FROM guest_profiles WHERE guest_id = {placeholder}", (str(payload.guest_id),)).fetchone():
            raise HTTPException(status_code=404, detail="Play one game before linking this guest profile")
        existing = db.execute(f"SELECT guest_id FROM account_profiles WHERE account_id = {placeholder}", (account_id,)).fetchone()
        if existing:
            raise HTTPException(status_code=409, detail="This account already has an arcade profile")
        try:
            db.execute(f"INSERT INTO account_profiles(account_id, guest_id, created_at) VALUES ({placeholder}, {placeholder}, {placeholder})", (account_id, str(payload.guest_id), now))
            db.execute(f"INSERT INTO account_visibility(account_id, is_private) VALUES ({placeholder}, TRUE) ON CONFLICT(account_id) DO NOTHING", (account_id,))
        except Exception as error:
            raise HTTPException(status_code=409, detail="This guest profile is already linked to an account") from error
        return _profile_metrics(db, str(payload.guest_id))


@app.delete("/api/account/me", status_code=204)
def delete_account(request: Request, authorization: Annotated[str | None, Header()] = None) -> None:
    account_id = _supabase_user(authorization)
    _rate_account("account-delete", account_id, request)
    if not SUPABASE_SECRET_KEY:
        raise HTTPException(status_code=503, detail="Account deletion needs the server-side Supabase secret key")
    request = urllib.request.Request(f"{SUPABASE_URL}/auth/v1/admin/users/{account_id}", method="DELETE",
        headers=_supabase_admin_headers())
    try:
        with urllib.request.urlopen(request, timeout=8):
            pass
    except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError) as error:
        raise HTTPException(status_code=502, detail="The account provider could not delete this account") from error
    placeholder = "%s" if DATABASE_URL else "?"
    with connect() as db:
        linked = db.execute(f"SELECT guest_id FROM account_profiles WHERE account_id = {placeholder}", (account_id,)).fetchone()
        if linked:
            guest_id = linked["guest_id"]
            for table in ("scores", "game_sessions", "player_game_stats", "player_achievements", "player_favorites", "player_inventory", "coin_transactions", "challenge_completions"):
                db.execute(f"DELETE FROM {table} WHERE guest_id = {placeholder}", (guest_id,))
            db.execute(f"DELETE FROM account_profiles WHERE account_id = {placeholder}", (account_id,))
            db.execute(f"DELETE FROM account_visibility WHERE account_id = {placeholder}", (account_id,))
            db.execute(f"DELETE FROM guest_profiles WHERE guest_id = {placeholder}", (guest_id,))


@app.get("/api/social/profile")
def social_profile(authorization: Annotated[str | None, Header()] = None) -> dict[str, object]:
    user_id = _supabase_user(authorization)
    rows = _supabase_rest("GET", f"arcade_profiles?user_id=eq.{user_id}&select=username,is_private")
    return rows[0] if rows else {"username": "", "is_private": True}


@app.put("/api/social/profile")
def save_social_profile(payload: SocialProfileUpdate, request: Request, authorization: Annotated[str | None, Header()] = None) -> dict[str, object]:
    user_id = _supabase_user(authorization)
    _rate_account("social-write", user_id, request)
    username = payload.username.lower()
    try:
        rows = _supabase_rest("POST", "arcade_profiles?on_conflict=user_id", {"user_id": user_id, "username": username,
            "is_private": payload.is_private, "updated_at": datetime.now(timezone.utc).isoformat(timespec="seconds")},
            prefer="resolution=merge-duplicates,return=representation")
    except HTTPException as error:
        if error.status_code == 409:
            raise HTTPException(status_code=409, detail="That username is already taken") from error
        raise
    if not rows:
        raise HTTPException(status_code=409, detail="That username is already taken")
    placeholder = "%s" if DATABASE_URL else "?"
    with connect() as db:
        db.execute(f"INSERT INTO account_visibility(account_id, is_private) VALUES ({placeholder}, {placeholder}) ON CONFLICT(account_id) DO UPDATE SET is_private = EXCLUDED.is_private", (user_id, payload.is_private))
    return {"username": rows[0]["username"], "is_private": rows[0]["is_private"]}


@app.get("/api/social/friends")
def list_friends(authorization: Annotated[str | None, Header()] = None) -> dict[str, list[dict[str, object]]]:
    user_id = _supabase_user(authorization)
    rows = _supabase_rest("GET", f"arcade_friend_requests?or=(sender_uid.eq.{user_id},recipient_uid.eq.{user_id})&select=*")
    friends: list[dict[str, object]] = []; incoming: list[dict[str, object]] = []; outgoing: list[dict[str, object]] = []
    for row in rows:
        other_id = row["recipient_uid"] if row["sender_uid"] == user_id else row["sender_uid"]
        profiles = _supabase_rest("GET", f"arcade_profiles?user_id=eq.{other_id}&select=username,is_private")
        item = {"id": row["id"], "user_id": other_id, "username": profiles[0]["username"] if profiles else "Arcade player", "is_private": profiles[0]["is_private"] if profiles else True}
        if row["status"] == "accepted": friends.append(item)
        elif row["recipient_uid"] == user_id: incoming.append(item)
        else: outgoing.append(item)
    return {"friends": friends, "incoming": incoming, "outgoing": outgoing}


@app.post("/api/social/friend-requests", status_code=201)
def request_friend(payload: FriendRequestCreate, request: Request, authorization: Annotated[str | None, Header()] = None) -> dict[str, object]:
    user_id = _supabase_user(authorization)
    _rate_account("social-write", user_id, request)
    username = payload.username.lower()
    profiles = _supabase_rest("GET", f"arcade_profiles?username=eq.{username}&select=user_id,username,is_private")
    if not profiles or profiles[0]["user_id"] == user_id:
        raise HTTPException(status_code=404, detail="No matching arcade player was found")
    recipient = str(profiles[0]["user_id"])
    existing = _supabase_rest("GET", f"arcade_friend_requests?or=(and(sender_uid.eq.{user_id},recipient_uid.eq.{recipient}),and(sender_uid.eq.{recipient},recipient_uid.eq.{user_id}))&select=id")
    if existing:
        raise HTTPException(status_code=409, detail="A request or friendship already exists")
    try:
        rows = _supabase_rest("POST", "arcade_friend_requests", {"sender_uid": user_id, "recipient_uid": recipient, "status": "pending"})
    except HTTPException as error:
        if error.status_code == 502:
            raise
        raise HTTPException(status_code=409, detail="A request or friendship already exists") from error
    return {"id": rows[0]["id"] if rows else "", "username": username, "status": "pending"}


@app.post("/api/social/friend-requests/{request_id}/accept")
def accept_friend(request_id: UUID, request: Request, authorization: Annotated[str | None, Header()] = None) -> dict[str, object]:
    user_id = _supabase_user(authorization)
    _rate_account("social-write", user_id, request)
    rows = _supabase_rest("PATCH", f"arcade_friend_requests?id=eq.{request_id}&recipient_uid=eq.{user_id}&status=eq.pending", {"status": "accepted", "updated_at": datetime.now(timezone.utc).isoformat(timespec="seconds")})
    if not rows:
        raise HTTPException(status_code=404, detail="Pending friend request not found")
    return {"status": "accepted", "id": str(request_id)}


@app.delete("/api/social/friends/{friend_id}", status_code=204)
def remove_friend(friend_id: UUID, request: Request, authorization: Annotated[str | None, Header()] = None) -> None:
    user_id = _supabase_user(authorization)
    _rate_account("social-write", user_id, request)
    _supabase_rest("DELETE", f"arcade_friend_requests?status=eq.accepted&or=(and(sender_uid.eq.{user_id},recipient_uid.eq.{friend_id}),and(sender_uid.eq.{friend_id},recipient_uid.eq.{user_id}))")


@app.get("/api/social/players/{username}")
def view_player(username: str, authorization: Annotated[str | None, Header()] = None) -> dict[str, object]:
    user_id = _supabase_user(authorization)
    if not re.fullmatch(r"[a-zA-Z0-9_]{3,20}", username):
        raise HTTPException(status_code=422, detail="Invalid player handle")
    profiles = _supabase_rest("GET", f"arcade_profiles?username=eq.{username.lower()}&select=user_id,username,is_private")
    if not profiles:
        raise HTTPException(status_code=404, detail="Arcade player not found")
    player = profiles[0]
    if player["user_id"] != user_id and player["is_private"]:
        connection = _supabase_rest("GET", f"arcade_friend_requests?status=eq.accepted&or=(and(sender_uid.eq.{user_id},recipient_uid.eq.{player['user_id']}),and(sender_uid.eq.{player['user_id']},recipient_uid.eq.{user_id}))&select=id")
        if not connection:
            raise HTTPException(status_code=403, detail="This player profile is private")
    placeholder = "%s" if DATABASE_URL else "?"
    with connect() as db:
        linked = db.execute(f"SELECT guest_id FROM account_profiles WHERE account_id = {placeholder}", (player["user_id"],)).fetchone()
        if not linked:
            return {"username": player["username"], "is_private": player["is_private"], "profile": None}
        return {"username": player["username"], "is_private": player["is_private"], "profile": _profile_metrics(db, linked["guest_id"])}


@app.post("/api/rooms", status_code=201)
def create_room(payload: RoomCreate, request: Request, authorization: Annotated[str | None, Header()] = None) -> dict[str, object]:
    user_id = _supabase_user(authorization)
    _rate_account("room-create", user_id, request)
    room_id = str(uuid4())
    initial_state: dict[str, object] = {"board": [None] * 9} if payload.game_id == "tic-tac-toe" else {"board": [[None] * 7 for _ in range(6)]} if payload.game_id == "connect-four" else {"fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"}
    rows = _supabase_rest("POST", "multiplayer_rooms", {"id": room_id, "game_id": payload.game_id, "host_uid": user_id,
        "current_turn": user_id, "state": initial_state, "version": 0, "status": "waiting"})
    return rows[0] if rows else {"id": room_id, "game_id": payload.game_id, "host_uid": user_id, "status": "waiting", "version": 0, "state": initial_state}


@app.post("/api/rooms/{room_id}/join")
def join_room(room_id: UUID, request: Request, authorization: Annotated[str | None, Header()] = None) -> dict[str, object]:
    user_id = _supabase_user(authorization)
    _rate_account("room-join", user_id, request)
    rows = _supabase_rest("GET", f"multiplayer_rooms?id=eq.{room_id}&select=*")
    if not rows:
        raise HTTPException(status_code=404, detail="Room not found")
    room = rows[0]
    if room.get("host_uid") == user_id or room.get("guest_uid") == user_id:
        return room
    if room.get("status") != "waiting" or room.get("guest_uid") is not None:
        raise HTTPException(status_code=409, detail="This room is already full")
    joined = _supabase_rest("PATCH", f"multiplayer_rooms?id=eq.{room_id}&status=eq.waiting&guest_uid=is.null", {"guest_uid": user_id, "status": "active"})
    if not joined:
        raise HTTPException(status_code=409, detail="Someone joined this room first")
    return joined[0]


@app.get("/api/rooms/{room_id}")
def get_room(room_id: UUID, authorization: Annotated[str | None, Header()] = None) -> dict[str, object]:
    user_id = _supabase_user(authorization)
    return _room_for_player(room_id, user_id)


@app.post("/api/rooms/{room_id}/moves")
def submit_room_move(room_id: UUID, payload: RoomMove, request: Request, authorization: Annotated[str | None, Header()] = None) -> dict[str, object]:
    user_id = _supabase_user(authorization)
    _rate_account("room-move", user_id, request)
    room = _room_for_player(room_id, user_id)
    if room.get("status") != "active":
        raise HTTPException(status_code=409, detail="This room is not in an active match")
    if room.get("current_turn") != user_id:
        raise HTTPException(status_code=409, detail="It is the other player's turn")
    if int(room.get("version", -1)) != payload.version:
        raise HTTPException(status_code=409, detail="The room changed. Refresh the board before moving")
    state = dict(room.get("state") or {})
    game_id = room.get("game_id")
    winner: str | None = None
    complete = False
    if game_id == "tic-tac-toe":
        if set(payload.move) != {"index"}:
            raise HTTPException(status_code=422, detail="A Tic-Tac-Toe move must contain only a board square")
        index = payload.move.get("index")
        if not isinstance(index, int) or index < 0 or index > 8:
            raise HTTPException(status_code=422, detail="Choose a valid board square")
        board = list(state.get("board", []))
        if len(board) != 9 or board[index] is not None:
            raise HTTPException(status_code=409, detail="That square is occupied")
        mark = "X" if user_id == room.get("host_uid") else "O"
        board[index] = mark
        state["board"] = board
        complete = any(all(board[i] == mark for i in line) for line in ((0,1,2),(3,4,5),(6,7,8),(0,3,6),(1,4,7),(2,5,8),(0,4,8),(2,4,6)))
        complete = complete or all(cell is not None for cell in board)
        if complete and any(all(board[i] == mark for i in line) for line in ((0,1,2),(3,4,5),(6,7,8),(0,3,6),(1,4,7),(2,5,8),(0,4,8),(2,4,6))): winner = user_id
    elif game_id == "connect-four":
        if set(payload.move) != {"column"}:
            raise HTTPException(status_code=422, detail="A Connect Four move must contain only a column")
        column = payload.move.get("column")
        if not isinstance(column, int) or column < 0 or column > 6:
            raise HTTPException(status_code=422, detail="Choose a valid column")
        board = [list(row) for row in state.get("board", [])]
        if len(board) != 6 or any(len(row) != 7 for row in board):
            raise HTTPException(status_code=409, detail="This room has an invalid board")
        row = next((r for r in range(5, -1, -1) if board[r][column] is None), None)
        if row is None: raise HTTPException(status_code=409, detail="That column is full")
        mark = "R" if user_id == room.get("host_uid") else "Y"
        board[row][column] = mark
        state["board"] = board
        won = False
        for dr, dc in ((0,1),(1,0),(1,1),(1,-1)):
            run = 1
            for sign in (-1, 1):
                r, c = row + dr * sign, column + dc * sign
                while 0 <= r < 6 and 0 <= c < 7 and board[r][c] == mark:
                    run += 1; r += dr * sign; c += dc * sign
            won = won or run >= 4
        complete = won or all(cell is not None for board_row in board for cell in board_row)
        if won: winner = user_id
    else:
        if not {"from", "to"}.issubset(payload.move) or set(payload.move) - {"from", "to", "promotion"}:
            raise HTTPException(status_code=422, detail="A chess move must contain valid source and destination squares")
        try:
            import chess
            game = chess.Board(str(state.get("fen", "")))
            source, target = payload.move.get("from"), payload.move.get("to")
            if not isinstance(source, str) or not isinstance(target, str): raise ValueError("bad squares")
            promotion = payload.move.get("promotion")
            uci = source + target + (str(promotion) if promotion else "")
            move = chess.Move.from_uci(uci)
            if move not in game.legal_moves: raise ValueError("illegal move")
            game.push(move); state["fen"] = game.fen(); complete = game.is_game_over(claim_draw=True)
            if complete and game.is_checkmate(): winner = user_id
        except (ValueError, AssertionError):
            raise HTTPException(status_code=422, detail="That is not a legal chess move")
    next_turn = user_id if complete else (room.get("guest_uid") if user_id == room.get("host_uid") else room.get("host_uid"))
    changes = {"state": state, "version": payload.version + 1, "current_turn": next_turn,
        "status": "complete" if complete else "active", "winner_uid": winner, "updated_at": datetime.now(timezone.utc).isoformat(timespec="seconds")}
    updated = _supabase_rest("PATCH", f"multiplayer_rooms?id=eq.{room_id}&version=eq.{payload.version}&current_turn=eq.{user_id}", changes)
    if not updated:
        raise HTTPException(status_code=409, detail="Another move arrived first. Refresh the room")
    return updated[0]


@app.get("/api/games")
def list_games() -> list[dict[str, str]]:
    return GAMES


@app.get("/api/bonus-tools")
def list_bonus_tools() -> list[dict[str, str]]:
    return BONUS_TOOLS


@app.post("/api/sessions", status_code=201)
def start_session(payload: SessionCreate, request: Request, authorization: Annotated[str | None, Header()] = None) -> dict[str, str]:
    if payload.game_id not in GAME_IDS:
        raise HTTPException(status_code=404, detail="Game not found")
    name = " ".join(payload.player_name.split())
    if not name:
        raise HTTPException(status_code=422, detail="Player name cannot be blank")
    session_id = str(uuid4())
    guest_id = str(payload.guest_id or uuid4())
    if payload.guest_id:
        with connect() as db:
            _authorize_guest(db, guest_id, authorization)
        _rate_guest("session", guest_id, request)
    elif authorization:
        _rate_account("session", _supabase_user(authorization), request)
    else:
        _rate_network(request)
    started_at = datetime.now(timezone.utc).isoformat(timespec="milliseconds")
    with connect() as db:
        _authorize_guest(db, guest_id, authorization)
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
    category_performance = _category_performance(stats)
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
        "category_performance": category_performance,
        "skill_ratings": [{"category": row["category"], "rating": 600 + int(row["value"]) * 12, "games": row["games"]} for row in category_performance],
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
        elif metric.startswith("world:"):
            value = sum(1 for game_id in WORLD_GAME_IDS.get(metric.split(":", 1)[1], set()) if stats.get(game_id, 0) > 0)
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
def get_profile(guest_id: UUID, authorization: Annotated[str | None, Header()] = None) -> dict[str, object]:
    with connect() as db:
        _authorize_guest(db, str(guest_id), authorization)
        return _profile_metrics(db, str(guest_id))


@app.patch("/api/profiles/{guest_id}")
def update_profile(guest_id: UUID, payload: ProfileUpdate, request: Request, authorization: Annotated[str | None, Header()] = None) -> dict[str, object]:
    name = " ".join(payload.player_name.split())
    if not name:
        raise HTTPException(status_code=422, detail="Player name cannot be blank")
    with connect() as db:
        _authorize_guest(db, str(guest_id), authorization)
    _rate_guest("profile-write", str(guest_id), request)
    with connect() as db:
        _authorize_guest(db, str(guest_id), authorization)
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
def profile_challenges(guest_id: UUID, authorization: Annotated[str | None, Header()] = None) -> dict[str, object]:
    now = datetime.now(timezone.utc)
    day = now.date().isoformat()
    monday = (now.date() - timedelta(days=now.weekday())).isoformat()
    with connect() as db:
        _authorize_guest(db, str(guest_id), authorization)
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
def add_favorite(guest_id: UUID, game_id: str, request: Request, authorization: Annotated[str | None, Header()] = None) -> dict[str, bool]:
    if game_id not in GAME_IDS:
        raise HTTPException(status_code=404, detail="Game not found")
    with connect() as db:
        _authorize_guest(db, str(guest_id), authorization)
    _rate_guest("profile-write", str(guest_id), request)
    with connect() as db:
        _authorize_guest(db, str(guest_id), authorization)
        placeholder = "%s" if DATABASE_URL else "?"
        _profile_metrics(db, str(guest_id))
        db.execute(
            f"INSERT INTO player_favorites(guest_id, game_id, created_at) VALUES ({placeholder}, {placeholder}, {placeholder}) ON CONFLICT(guest_id, game_id) DO NOTHING",
            (str(guest_id), game_id, datetime.now(timezone.utc).isoformat(timespec="seconds")),
        )
        _unlock_achievements(db, str(guest_id), datetime.now(timezone.utc))
    return {"favorite": True}


@app.delete("/api/profiles/{guest_id}/favorites/{game_id}")
def remove_favorite(guest_id: UUID, game_id: str, request: Request, authorization: Annotated[str | None, Header()] = None) -> dict[str, bool]:
    with connect() as db:
        _authorize_guest(db, str(guest_id), authorization)
    _rate_guest("profile-write", str(guest_id), request)
    with connect() as db:
        _authorize_guest(db, str(guest_id), authorization)
        placeholder = "%s" if DATABASE_URL else "?"
        db.execute(f"DELETE FROM player_favorites WHERE guest_id = {placeholder} AND game_id = {placeholder}", (str(guest_id), game_id))
    return {"favorite": False}


@app.get("/api/shop")
def shop() -> list[dict[str, object]]:
    return COSMETICS


@app.post("/api/shop/{cosmetic_id}/purchase")
def purchase_cosmetic(cosmetic_id: str, payload: GuestRequest, request: Request, authorization: Annotated[str | None, Header()] = None) -> dict[str, object]:
    item = next((item for item in COSMETICS if item["id"] == cosmetic_id), None)
    if not item:
        raise HTTPException(status_code=404, detail="Cosmetic not found")
    now = datetime.now(timezone.utc).isoformat(timespec="seconds")
    guest_id = str(payload.guest_id)
    with connect() as db:
        _authorize_guest(db, guest_id, authorization)
    _rate_guest("profile-write", guest_id, request)
    placeholder = "%s" if DATABASE_URL else "?"
    with connect() as db:
        _authorize_guest(db, guest_id, authorization)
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
def equip_cosmetic(guest_id: UUID, cosmetic_id: str, request: Request, authorization: Annotated[str | None, Header()] = None) -> dict[str, object]:
    if not any(item["id"] == cosmetic_id for item in COSMETICS):
        raise HTTPException(status_code=404, detail="Cosmetic not found")
    with connect() as db:
        _authorize_guest(db, str(guest_id), authorization)
    _rate_guest("profile-write", str(guest_id), request)
    placeholder = "%s" if DATABASE_URL else "?"
    with connect() as db:
        _authorize_guest(db, str(guest_id), authorization)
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
    sql = "SELECT s.player_name, s.game_id, s.score, s.created_at FROM scores s LEFT JOIN account_profiles ap ON ap.guest_id = s.guest_id LEFT JOIN account_visibility av ON av.account_id = ap.account_id WHERE COALESCE(av.is_private, FALSE) = FALSE"
    values: tuple[object, ...] = ()
    conditions: list[str] = []
    if game_id:
        conditions.append(f"s.game_id = {placeholder}")
        values = (game_id,)
    if season == "current":
        now = datetime.now(timezone.utc)
        month_start = datetime(now.year, now.month, 1, tzinfo=timezone.utc).isoformat(timespec="seconds")
        conditions.append(f"s.created_at >= {placeholder}")
        values += (month_start,)
    if conditions:
        sql += " AND " + " AND ".join(conditions)
    sql += f" ORDER BY s.score DESC, s.created_at ASC LIMIT {placeholder}"
    values += (limit,)
    with connect() as db:
        rows = db.execute(sql, values).fetchall()
    return [dict(row) for row in rows]


@app.post("/api/scores", status_code=201)
def submit_score(payload: ScoreCreate, request: Request, authorization: Annotated[str | None, Header()] = None) -> dict[str, object]:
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
        if session["guest_id"]:
            _authorize_guest(db, session["guest_id"], authorization)
            _rate_guest("score", session["guest_id"], request)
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


